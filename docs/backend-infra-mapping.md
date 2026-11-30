# Backend infrastructure mapping

This document maps the scaffold's architecture to the backend infrastructure that would run it in a real FamilyChat multi-space deployment.

The repository is intentionally not deployable yet. It has no `wrangler.toml`, Cloudflare bindings, SQL migrations, OAuth implementation, UI, or real Pi Durable wiring. This file explains where each backend responsibility would live, how it would compute, where it would store state, and which source files model that responsibility.

## High-level infrastructure picture

```text
Browser / client
  │
  │ HTTPS request with authenticated workspace route
  ▼
Cloudflare Access or app auth
  │ verifies user identity
  ▼
Cloudflare Worker edge entrypoint
  │ validates request and workspace ID
  │ asks catalog for trusted workspace record
  ▼
WorkspaceCatalog Durable Object or storage-backed service
  │ stores workspace identity, kind, title, owner, members, lifecycle
  │ returns trusted WorkspaceRecord
  ▼
Cloudflare Worker edge router
  │ checks membership/authorization
  │ addresses Session Durable Object by workspace ID
  ▼
Session Durable Object instance, one per workspace
  │ owns durable workspace runtime state
  │ confirms Session kind matches catalog kind
  │ creates SpaceRuntime from trusted kind
  ▼
Pi Durable Harness inside Session DO
  │ runs conversations, tools, streaming, tasks, schedules, compaction
  │ uses Session DO storage for workspace-local durable state
  ▼
Tool executors and integration services
  │ enforce grants, kind allowlists, OAuth/credential boundaries
  │ call external APIs only after authorization

Cross-space product services
  ├── NotificationHub: user inbox + unread state + exact source links
  └── Admin control plane: admin-only config projections and mutations
```

## Infra responsibility table

| Layer | Production infra | What it computes | What it stores | Scaffold files |
|---|---|---|---|---|
| Client shell | Browser/React app, not included | Cloudflare OS-inspired role-aware navigation, responsive chat/gadget views | Local UI state only | `src/ui/*`, `docs/product-ui.md` |
| Auth boundary | Cloudflare Access or app auth | User identity and session trust | Auth provider/session data | Not implemented; represented by `AuthenticatedRequest` |
| Edge router | Cloudflare Worker | Request routing, input validation, catalog lookup, membership gate, DO addressing | Ideally none beyond request context | `src/worker/index.ts` |
| Workspace catalog | Durable Object or database-backed service | Workspace lookup, creation policy, kind decoding, lifecycle | Workspace records, members, lifecycle metadata | `src/catalog/workspace-catalog.ts`, `src/protocol/spaces.ts` |
| Session runtime | Session Durable Object | Durable kind check, runtime selection, Pi Durable bootstrapping | Session kind, conversations, tasks, schedules, gadgets, attachments, Pi state | `src/worker/session.ts`, `src/spaces/session-identity.ts` |
| Runtime composition | Plain TypeScript on the server | Prompt/skill/integration/search selection from trusted kind | No durable state; derived each initialization | `src/runtime/*` |
| Tool definitions | Plain TypeScript on the server | Feature-owned definitions explicitly selected by each runtime | No durable state; executors remain ordinary code | `src/tools/*-tools.ts`, `src/runtime/*-runtime.ts` |
| Skills | Fixed Skill Hub storage or file-backed service | Skill resolution by scope order | Space, kind, and shared skill documents | `src/skills/scopes.ts` |
| Integrations | Integrations Durable Object/service + external APIs | Credential lookup, grant checks, API calls | OAuth tokens/secrets in integration owner; grants in chosen workspace owner | `src/integrations/grants.ts` |
| Search | Session-local indexes plus explicit bridge | Local retrieval and bounded cross-space reads | Workspace-local indexes/documents; maybe vector/text indexes | `src/search/policy.ts` |
| Notification center | Global NotificationHub DO/service | Idempotent user inbox, grouping, read state, source deep links | Bounded notification projections by recipient | `src/notifications/notification-center.ts` |
| Admin control plane | Admin-authorized Worker/DO API | Model/tool/skill config and bounded analytics | Optional deployment overrides; no secrets in views | `src/admin/admin-control-plane.ts` |
| Tests/checks | CI runner | Type safety, policy tests, boundary checks | CI artifacts only | `test/*`, `scripts/check-architecture.mjs` |

## Compute mapping

### 1. Browser/client compute

**Production role:**

The browser renders the application shell, central notification route, selected workspace, chat stream, gadget views, and role-appropriate settings. It may send a selected `workspaceId`, but it must not be trusted to choose the runtime kind for an existing workspace.

**What it can compute:**

- UI state
- route parameters
- optimistic local display state
- user-entered messages and commands

**What it must not compute authoritatively:**

- `SpaceKind` for an existing workspace
- membership or access decisions
- tool availability
- integration availability
- cross-space authorization

**Scaffold representation:**

No React code is included. `src/ui/navigation.ts` and `src/ui/shell-layout.ts` capture the role-aware and responsive shell policy; shared client-safe contracts are under `src/protocol/`.

### 2. Auth compute

**Production role:**

Cloudflare Access or an app auth layer verifies the user before backend code opens workspace state.

**What it computes:**

- authenticated user identity
- request trust context
- possibly organization/team membership claims

**What it stores:**

- outside this app scaffold; owned by the auth provider/session system

**Scaffold representation:**

`src/worker/index.ts` defines:

```ts
export interface AuthenticatedRequest extends RequestPrincipal {
  readonly workspaceId: string;
}
```

That type represents the request after authentication has already happened. `RequestPrincipal.role` is server-derived and controls deployment-level admin access; it is separate from workspace membership.

### 3. Edge Worker compute

**Production role:**

The Cloudflare Worker is the stateless backend entrypoint. It should authenticate, validate, authorize, and route to the right Durable Object.

**What it computes:**

- request parsing
- input validation
- catalog lookup
- membership check
- Session Durable Object ID from workspace ID
- routing response/stream handling

**What it stores:**

- nothing durable by default
- request-local context only

**Scaffold representation:**

`src/worker/index.ts` contains `routeWorkspaceRequest()`:

```ts
const workspace = await catalog.require(request.workspaceId);
if (workspace.ownerId !== request.userId) throw new Error("Workspace not found");
const session = getSession(workspace.id);
const runtime = await session.initialize();
```

In production, the ownership check should become a real membership check. The important infrastructure behavior is that the Worker asks the catalog first, then opens the Session by trusted workspace ID.

### 4. WorkspaceCatalog compute

**Production role:**

`WorkspaceCatalog` is the control-plane storage owner for workspace identity.

**What it computes:**

- create-workspace validation
- trusted workspace lookup
- default kind decoding for legacy rows
- lifecycle policy
- membership policy, once implemented

**What it stores:**

- workspace ID
- durable `SpaceKind`
- title
- owner ID
- created/updated timestamps
- production additions such as members, archived/deleted flags, retention policy, and sharing settings

**Scaffold representation:**

`src/protocol/spaces.ts` defines `WorkspaceRecord`:

```ts
export interface WorkspaceRecord {
  readonly id: string;
  readonly kind: SpaceKind;
  readonly title: string;
  readonly ownerId: string;
  readonly createdAt: number;
  readonly updatedAt: number;
}
```

`src/catalog/workspace-catalog.ts` defines `WorkspaceCatalog` and `WorkspaceCatalogStore`.

In production, `WorkspaceCatalogStore` would be implemented by Durable Object SQLite, D1, or another explicitly chosen data owner. The scaffold intentionally leaves that open.

### 5. Session Durable Object compute

**Production role:**

A Session Durable Object instance owns one workspace's execution-plane state. The Durable Object ID should be derived from the workspace ID, so each workspace has isolated runtime state.

**What it computes:**

- startup/initialization
- durable kind establishment
- catalog/Session mismatch detection
- runtime creation
- Pi Durable Harness bootstrapping
- WebSocket or streaming coordination
- task, schedule, alarm, attachment, and gadget restoration

**What it stores:**

- Session's durable `SpaceKind`
- conversations
- Pi Durable documents/state
- tasks
- schedules/alarms
- gadget metadata
- attachment metadata
- local indexes or references needed by the workspace runtime

**Scaffold representation:**

`src/worker/session.ts` models this shape:

```ts
const workspace = await this.catalog.require(this.workspaceId);
const kind = await establishSessionKind(workspace.kind, this.identityStore);
this.runtime = createSpaceRuntime(kind, {
  workspaceId: workspace.id,
  ownerId: workspace.ownerId,
});
```

`src/spaces/session-identity.ts` handles the durable identity rule.

### 6. Runtime composition compute

**Production role:**

Runtime composition is pure server-side compute. It converts trusted `SpaceKind` into a `SpaceRuntime` describing prompt, tools, skills, integration policy, and search policy.

**What it computes:**

- selected system prompt
- available model-facing tool specs
- skill scope order
- allowed integration IDs
- search policy

**What it stores:**

- no durable state directly
- output can be rebuilt from trusted workspace identity and code

**Scaffold representation:**

- `src/runtime/create-space-runtime.ts`
- `src/runtime/family-runtime.ts`
- `src/runtime/learning-runtime.ts`
- `src/runtime/personal-runtime.ts`
- `src/runtime/work-runtime.ts`
- `src/runtime/contracts.ts`

The selection is an exhaustive switch, not model classification:

```ts
switch (kind) {
  case "family": return createFamilyRuntime(context);
  case "learning": return createLearningRuntime(context);
  case "personal": return createPersonalRuntime(context);
  case "work": return createWorkRuntime(context);
}
```

### 7. Pi Durable Harness compute

**Production role:**

Pi Durable is the agent kernel. It should run inside or alongside the Session Durable Object, using that Session's durable storage and selected runtime configuration.

**What it computes:**

- chat turns
- model streaming
- tool calls
- task execution
- recovery/compaction
- durable message and document updates

**What it stores:**

- conversation history
- durable documents
- task state
- compaction/recovery state
- tool execution metadata as appropriate

**Scaffold representation:**

The scaffold does not import Pi Durable. `src/runtime/contracts.ts` explains that `SpaceRuntime` is a description that production code should translate into Pi Durable tools, prompt sections, extensions, settings, and `HarnessOptions`.

### 8. Tool definition and executor compute

**Production role:**

Feature modules define ordinary model-facing tools once. Each runtime explicitly imports and lists the tools it installs; there is no second kind dispatcher or global filtering catalog. Every executor must re-check authorization before reading or mutating data.

**What it computes:**

- input validation
- permission checks
- integration grant checks
- external API calls
- durable mutations if authorized

**What it stores:**

- usually no global state
- may write results or metadata into the Session DO
- credentials remain in the integration owner, not in the model/runtime object

**Scaffold representation:**

`src/tools/family-tools.ts` defines Family-only capabilities. `src/tools/shared-tools.ts` and `src/tools/github-tools.ts` define reusable capabilities once. Runtime files visibly compose those definitions.

`src/runtime/contracts.ts` defines the model-facing `ToolSpec`:

```ts
export interface ToolSpec {
  readonly name: string;
  readonly purpose: string;
}
```

Real typed executors are deliberately omitted. In production these modules become narrow factories returning Pi `ToolRegistration` objects from only the dependencies they use. Runtime omission reduces exposure but does not replace workspace grants or requester authorization.

### 9. Notification center compute

Each Session publishes a bounded notice only after a visible source entry commits. A global NotificationHub deduplicates it by recipient/workspace/conversation/entry, stores read state, and returns user-scoped pages grouped as follow-up, agent, or person. Opening an item routes back to the authoritative Session entry; the hub never becomes a transcript copy.

The scaffold representation is `src/notifications/notification-center.ts` and `docs/notification-center.md`.

### 10. Admin control-plane compute

A server-derived platform role gates bounded snapshots and mutations for model, tool, and skill configuration. Analytics remain read-only aggregates. Admin configuration may disable code-declared capabilities but cannot upload arbitrary executable code, reveal credentials, or bypass workspace authorization.

The scaffold representation is `src/admin/admin-control-plane.ts` and `docs/admin-control-plane.md`.

## Storage mapping

### Workspace identity storage

**Owner:** `WorkspaceCatalog`

**Production storage candidate:**

- WorkspaceCatalog Durable Object SQLite table
- or a small D1/database-backed catalog service

**Stores:**

- `WorkspaceRecord`
- members
- lifecycle state
- creation/update timestamps
- durable `SpaceKind`

**Source mapping:**

- `src/protocol/spaces.ts`
- `src/catalog/workspace-catalog.ts`

### Session runtime storage

**Owner:** Session Durable Object

**Production storage candidate:**

- Durable Object storage / SQLite attached to the Session DO

**Stores:**

- Session kind
- conversations
- Pi Durable state
- tasks and schedules
- gadgets
- attachments metadata
- local search/index metadata

**Source mapping:**

- `src/worker/session.ts`
- `src/spaces/session-identity.ts`

### Integration credential storage

**Owner:** Integrations Durable Object/service

**Production storage candidate:**

- Dedicated integration owner Durable Object
- encrypted secret storage/KV as appropriate
- OAuth provider token store

**Stores:**

- OAuth tokens
- refresh tokens
- credential metadata
- provider account identity

**Important boundary:**

A credential existing does not mean it is usable. The workspace still needs a grant and the runtime/kind must allow it.

**Source mapping:**

- `src/integrations/grants.ts`
- `src/runtime/contracts.ts`

### Space integration grants

**Owner:** Must be chosen once in production: either Session or Catalog.

**Recommended direction:**

- Catalog if grants are treated as workspace administration metadata.
- Session if grants are tightly tied to runtime-local configuration.

Do not duplicate ownership in both places.

**Stores:**

- workspace ID
- integration ID
- enabled/disabled state
- optional audit fields such as grantedBy and grantedAt

**Source mapping:**

- `src/integrations/grants.ts`

### Skill storage

**Owner:** Fixed Skill Hub instances or file-backed skill storage

**Production storage candidate:**

- local repo files for built-in shared/kind skills
- Durable Object or object storage for workspace-authored skills

**Stores:**

- `space:<workspaceId>` skills
- `kind:<kind>` skills
- `shared` skills

**Resolution order:**

```text
space:<workspaceId> → kind:<kind> → shared
```

**Source mapping:**

- `src/skills/scopes.ts`
- `src/runtime/contracts.ts`

### Search/index storage

**Owner:** Usually the Session DO for local workspace data; explicit bridge for cross-space reads.

**Production storage candidate:**

- Session-local SQLite FTS
- vector/text index owned by each workspace
- external index only if it preserves workspace boundaries

**Stores:**

- local searchable documents
- embeddings or text index rows, if used
- references to attachments/messages/tasks

**Cross-space rule:**

Cross-space search should query the target workspace through an authorized boundary, not by opening a global unbounded index.

**Source mapping:**

- `src/search/policy.ts`
- `src/runtime/contracts.ts`

## Render and frontend mapping

This scaffold has no render layer. In a complete app, render would likely be:

```text
Browser UI
  ├─ workspace switcher
  ├─ chat panel
  ├─ task/schedule panels
  ├─ gadget surface
  ├─ skill/settings pages
  └─ integration grant UI
```

**Where render state should live:**

- transient UI state in browser memory
- URL route includes workspace ID
- durable state in backend owners, not in the browser

**Render should consume:**

- safe protocol types from `src/protocol/`
- backend API responses after auth/catalog checks

**Render should not own:**

- trusted `SpaceKind` for existing spaces
- membership decisions
- tool authorization
- integration grant enforcement
- cross-space search permission

## Architecture-to-infra mapping by source path

### `src/protocol/spaces.ts`

**Infra role:** Shared contract layer.

**Compute:** Minimal validation/decoding helpers.

**Storage:** None directly.

**Production consumers:** Browser, Worker, Catalog DO, Session DO.

### `src/catalog/workspace-catalog.ts`

**Infra role:** Workspace control plane.

**Compute:** Create/load workspace records, validate IDs, decode legacy kinds.

**Storage:** Workspace catalog table/service.

**Production consumers:** Worker edge router and Session DO.

### `src/spaces/session-identity.ts`

**Infra role:** Durable identity guard inside execution plane.

**Compute:** Initializes Session kind once; fails closed on mismatch.

**Storage:** Session DO durable storage.

**Production consumers:** Session DO startup.

### `src/worker/index.ts`

**Infra role:** Stateless Worker router.

**Compute:** Authenticated request handling, catalog lookup, authorization, Session routing.

**Storage:** None durable.

**Production consumers:** HTTP routes, WebSocket routes, RPC endpoints.

### `src/worker/session.ts`

**Infra role:** Session Durable Object skeleton.

**Compute:** Runtime initialization and future Pi Durable bootstrapping.

**Storage:** Session-local durable state.

**Production consumers:** Worker router, Pi Durable Harness.

### `src/runtime/*`

**Infra role:** Runtime composition layer.

**Compute:** Chooses prompt, scoped tools, skills, policies.

**Storage:** None directly.

**Production consumers:** Session DO/Pi Durable setup.

### `src/tools/*-tools.ts`

**Infra role:** Feature-owned model-facing tool definitions.

**Compute:** Defines each capability once; runtime files explicitly choose which definitions to install.

**Storage:** None directly.

**Production consumers:** Runtime composition and future typed Pi tool factories.

### `src/skills/scopes.ts`

**Infra role:** Skill namespace routing.

**Compute:** Builds scope lookup order.

**Storage:** None directly; points to Skill Hub/storage namespaces.

**Production consumers:** Runtime composition and Skill Hub resolver.

### `src/integrations/grants.ts`

**Infra role:** Integration authorization policy.

**Compute:** Checks runtime policy, kind allowlist, and workspace grant.

**Storage:** Grant records and external credential stores in production.

**Production consumers:** Tool executors and integration services.

### `src/search/policy.ts`

**Infra role:** Search authorization policy.

**Compute:** Determines if cross-space search is allowed.

**Storage:** None directly; search indexes live in workspace/session owners.

**Production consumers:** Search tool executors.

## Request lifecycle example

### Example: opening a Learning workspace

```text
1. Browser requests /spaces/learning-1
2. Auth layer verifies user-1
3. Worker receives { userId: "user-1", workspaceId: "learning-1" }
4. Worker calls WorkspaceCatalog.require("learning-1")
5. Catalog returns WorkspaceRecord(kind: "learning", ownerId: "user-1")
6. Worker checks membership/ownership
7. Worker gets Session DO for "learning-1"
8. Session loads catalog again or receives trusted catalog context
9. Session reads its stored kind
10. If missing, Session writes "learning"
11. Session calls createSpaceRuntime("learning", context)
12. Learning runtime exposes github_read, web_search, schedule, gadget
13. Pi Durable starts with Learning prompt/tools/skills/policies
14. Tool calls re-check integration grants before using GitHub
```

### Example: blocked kind mismatch

```text
1. Catalog says workspace-1 is kind "family"
2. Session durable storage says workspace-1 was initialized as "work"
3. establishSessionKind("family", store) detects mismatch
4. Session startup throws
5. Request fails closed
```

This prevents old state from being silently reinterpreted under a different runtime/security policy.

### Example: blocked integration access

```text
1. Learning runtime policy allows only github
2. A cloudflare grant is mistakenly present for the workspace
3. integrationAvailable("learning", policy, cloudflareGrant) runs
4. kindAllowed("learning", "cloudflare") returns false
5. Tool cannot use Cloudflare credential
```

### Example: explicit cross-space search

```text
1. User is in Family space
2. User asks: "Search my Learning workspace for the TypeScript note"
3. Search tool builds CrossSpaceSearchRequest
4. canSearchAcrossSpaces() checks:
   - source != target
   - runtime policy is explicit
   - user intent is explicit
   - requester can read target
   - target kind is readable
5. Search proceeds only if all checks pass
```

## Deployment resources not yet present

The scaffold intentionally does not include these files/resources yet:

- `wrangler.toml`
- Cloudflare Worker entrypoint using real `fetch()`
- Durable Object class exports/bindings
- Durable Object migrations
- SQLite schema
- D1/KV/R2 bindings
- OAuth routes
- secrets configuration
- Pi Durable provider/model configuration
- frontend rendering build
- CI workflow file

When this scaffold is migrated into the real app, each of those should be added in small behavior-preserving PRs.

## Production ownership rules

1. `WorkspaceCatalog` owns workspace identity and kind.
2. One Session Durable Object instance owns one workspace's runtime state.
3. Pi Durable remains the agent kernel; do not create another agent loop.
4. Runtime selection is an exhaustive server-side switch.
5. Tools are ordinary typed executors with explicit authorization.
6. Credentials require both kind allowlist and workspace grant.
7. Search is local by default.
8. Cross-space reads are explicit, authorized, bounded, and labeled.
9. Browser/render code can display trusted backend results but cannot choose trusted runtime identity.
10. Each storage category has one owner; do not duplicate the same durable state across services.
