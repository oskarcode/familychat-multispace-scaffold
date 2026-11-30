# Glossary

This file defines the project terms used by the multi-space FamilyChat scaffold. The definitions are intentionally specific to this repository; some words have broader meanings elsewhere.

## Agent

**What it means here:**

The user-facing assistant experience backed by Pi Durable. The scaffold does not implement a new agent loop. It only shows how different workspace kinds choose different prompts, tools, skills, integration policy, and search policy before handing execution to Pi Durable.

**Example:**

A Learning space agent may have GitHub and web research tools, while a Family space agent may also have family search, Gmail, scheduling, gadgets, and narrow home controls.

**Used by:**

- `README.md`
- `docs/architecture.md`
- `src/runtime/contracts.ts`
- Runtime files under `src/runtime/`

## Catalog / WorkspaceCatalog

**What it means here:**

The control-plane owner of workspace identity. It stores or loads trusted workspace records, including the durable `SpaceKind`. The catalog answers: **which space is this, what kind is it, and who may enter?**

In production this would be a Durable Object or service backed by a database/SQLite table. In this scaffold it is represented by a TypeScript class and a small storage interface.

**Example:**

When a request arrives for `learning-1`, the Worker asks `WorkspaceCatalog.require("learning-1")`. The catalog returns a `WorkspaceRecord` whose `kind` is `"learning"`. The runtime is selected from that server-owned kind, not from a browser field or model guess.

**Defined in:**

- `src/catalog/workspace-catalog.ts`

**Consumed by:**

- `src/worker/index.ts`
- `src/worker/session.ts`
- `docs/architecture.md`

## Control plane

**What it means here:**

The part of the system that manages identity, membership, lifecycle, and trusted configuration. It decides what a workspace is before any model/tool runtime starts.

**Example:**

`WorkspaceCatalog` is control plane because it owns the workspace record and trusted `SpaceKind`.

**Used by:**

- `docs/architecture.md`
- `src/catalog/workspace-catalog.ts`

## Cross-space search

**What it means here:**

A bounded, explicitly authorized read from another workspace. Search is local by default. Cross-space search is only allowed when the runtime policy permits it, the user explicitly asks for it, the requester can read the target, and the target kind is allowed.

**Example:**

A Family runtime can explicitly search a Learning space if the user asks for it and the requester is authorized. A Work runtime currently has cross-space search disabled.

**Defined in:**

- `src/search/policy.ts`
- `src/runtime/contracts.ts` via `SearchPolicy`

**Consumed by:**

- Runtime files under `src/runtime/`
- `test/policies.test.ts`

## Durable Object / DO

**What it means here:**

A Cloudflare Durable Object is the production unit that would own isolated state for a workspace. The scaffold does not include real Cloudflare bindings, but the `Session` class models the execution-plane Durable Object shape.

**Example:**

Workspace `family-home` and workspace `learning-ts` would map to different Session Durable Object instances, each with separate durable state.

**Used by:**

- `README.md`
- `docs/architecture.md`
- `src/worker/session.ts`

## Execution plane

**What it means here:**

The part of the system that runs the selected assistant runtime and owns workspace-local durable state: conversations, tasks, schedules, gadgets, attachments, and Pi Durable state.

**Example:**

`Session.initialize()` is execution-plane code. It confirms durable identity, creates the runtime, and would then open Pi Durable in production.

**Used by:**

- `docs/architecture.md`
- `src/worker/session.ts`

## Explicit user intent

**What it means here:**

A requirement that the user clearly asks for a sensitive boundary-crossing action, such as searching another workspace. The system should not infer this silently from a vague request.

**Example:**

Allowed: “Search my Learning workspace for the TypeScript notes.”

Not allowed: A generic “answer this” request causing hidden cross-space reads.

**Defined in:**

- `src/search/policy.ts` as `explicitUserIntent`

**Consumed by:**

- `canSearchAcrossSpaces()`
- `test/policies.test.ts`

## Grant / SpaceIntegrationGrant

**What it means here:**

An explicit per-workspace permission to use a connected integration. A credential existing somewhere is not enough. The workspace must have an enabled grant and the runtime/kind must allow that integration.

**Example:**

A GitHub credential may exist, but a Learning workspace can use it only if there is an enabled `SpaceIntegrationGrant` for that workspace and `github` is allowed by policy.

**Defined in:**

- `src/integrations/grants.ts`

**Consumed by:**

- `integrationAvailable()`
- `test/policies.test.ts`

## Harness / Pi Durable Harness

**What it means here:**

The production Pi Durable runtime that would execute conversations, tools, tasks, recovery, compaction, and streaming. This scaffold intentionally does not reimplement the harness.

**Example:**

`SpaceRuntime` describes what should be installed. Production code would translate that into Pi Durable tools, prompt sections, extensions, settings, and `HarnessOptions`.

**Used by:**

- `README.md`
- `docs/architecture.md`
- `src/runtime/contracts.ts`

## Integration

**What it means here:**

A connected external capability or credential family that a runtime may use if allowed. The current integration IDs are `family-ai`, `gmail`, `github`, and `cloudflare`.

**Example:**

Family spaces allow `gmail`, `github`, `cloudflare`, and `family-ai`. Learning spaces currently allow only `github`.

**Defined in:**

- `src/runtime/contracts.ts` as `IntegrationId` and `IntegrationPolicy`
- `src/integrations/grants.ts`

**Consumed by:**

- Runtime files under `src/runtime/`
- `integrationAvailable()`
- `test/policies.test.ts`

## Kind allowlist

**What it means here:**

A fixed server-side list of which integrations are allowed for each `SpaceKind`. This is separate from runtime policy and separate from a workspace grant.

**Example:**

Even if someone creates a `cloudflare` grant for a Learning space, `integrationAvailable()` returns false because `learning` is not kind-allowlisted for `cloudflare`.

**Defined in:**

- `src/integrations/grants.ts` inside `kindAllowed()`

**Consumed by:**

- `integrationAvailable()`
- `test/policies.test.ts`

## Local search

**What it means here:**

Search within the current workspace only. Every `SearchPolicy` in this scaffold has `local: true`.

**Example:**

Searching conversations or documents inside the current Learning workspace is local search. Reading a Family workspace from Learning is cross-space search and requires extra checks.

**Defined in:**

- `src/runtime/contracts.ts` via `SearchPolicy.local`

**Consumed by:**

- Runtime files under `src/runtime/`

## Member / owner

**What it means here:**

Roles attached to a workspace. The scaffold defines the `WorkspaceRole` type, but the simplified route skeleton checks only `ownerId`. Production code should check full membership before Session state access.

**Example:**

`ownerId: "user-1"` means user `user-1` owns the workspace. A production membership table could also allow `member` users.

**Defined in:**

- `src/protocol/spaces.ts` as `WorkspaceRole`
- `src/protocol/spaces.ts` as `WorkspaceRecord.ownerId`

**Consumed by:**

- `src/worker/index.ts`
- `src/runtime/contracts.ts` via `SpaceRuntimeContext.ownerId`

## Protocol

**What it means here:**

Small, inert, serialized contracts shared by browser, Worker, and Durable Object code. Protocol code must not import runtime, Worker, or platform-specific implementation details.

**Example:**

`SpaceKind` and `WorkspaceRecord` are protocol types. They can be shared safely because they do not depend on Cloudflare bindings or runtime code.

**Defined in:**

- `src/protocol/spaces.ts`

**Protected by:**

- `scripts/check-architecture.mjs`

## Runtime / SpaceRuntime

**What it means here:**

The complete composition for one kind of space: prompt, tools, skill scopes, integration policy, and search policy.

`SpaceRuntime` is a description of what to install into Pi Durable. It is not a plugin framework, not a sandbox, and not another agent loop.

**Example:**

`createLearningRuntime()` returns a `SpaceRuntime` with a teaching prompt, GitHub/web/schedule/gadget tools, Learning skill scopes, GitHub integration policy, and explicit Learning-only cross-space search policy.

**Defined in:**

- `src/runtime/contracts.ts`

**Created by:**

- `src/runtime/family-runtime.ts`
- `src/runtime/learning-runtime.ts`
- `src/runtime/personal-runtime.ts`
- `src/runtime/work-runtime.ts`
- `src/runtime/create-space-runtime.ts`

**Consumed by:**

- `src/worker/session.ts`
- `test/runtime.test.ts`

## Runtime switch / createSpaceRuntime

**What it means here:**

The explicit server-side function that chooses a runtime from trusted `SpaceKind`.

**Example:**

`createSpaceRuntime("learning", context)` calls `createLearningRuntime(context)`.

**Defined in:**

- `src/runtime/create-space-runtime.ts`

**Consumed by:**

- `src/worker/session.ts`
- `test/runtime.test.ts`

## SearchPolicy

**What it means here:**

The contract that controls local and cross-space search behavior for a runtime.

**Fields:**

- `local`: always true in this scaffold.
- `crossSpace`: either `"disabled"` or `"explicit"`.
- `readableKinds`: the space kinds this runtime may read when cross-space search is allowed.
- `maxResults`: upper bound for returned results.

**Defined in:**

- `src/runtime/contracts.ts`

**Consumed by:**

- Runtime files under `src/runtime/`
- `src/search/policy.ts`

## Session

**What it means here:**

The execution-plane object for one workspace. In production this maps to one Durable Object instance per workspace. It owns workspace-local runtime state and initializes the correct `SpaceRuntime`.

**Example:**

A request for workspace `learning-1` gets the Session instance for `learning-1`. That Session confirms its durable kind and creates a Learning runtime.

**Defined in:**

- `src/worker/session.ts`

**Consumed by:**

- `src/worker/index.ts`

## SessionIdentityStore

**What it means here:**

The storage abstraction for the Session’s own durable `SpaceKind`. It lets `establishSessionKind()` read/write the kind without depending on real Cloudflare storage in this scaffold.

**Example:**

On first initialization, a Session with no stored kind writes `"learning"`. Later, if the catalog says `"family"`, startup fails because the stored Session kind is still `"learning"`.

**Defined in:**

- `src/spaces/session-identity.ts`

**Consumed by:**

- `src/worker/session.ts`
- `test/session-identity.test.ts`

## Skill

**What it means here:**

Reusable instruction or behavior content that can be resolved by scope. This scaffold models skill scope ordering but does not implement a full Skill Hub.

**Example:**

A Learning workspace may first look for `space:learning-1`, then `kind:learning`, then `shared` skills.

**Defined in:**

- `src/runtime/contracts.ts` as `SkillScope`
- `src/skills/scopes.ts`

**Consumed by:**

- Runtime files under `src/runtime/`
- `test/runtime.test.ts`

## Skill scope

**What it means here:**

A lookup namespace for skills. The order is nearest-to-broadest: workspace-specific, kind-specific, then shared.

**Example:**

For workspace `space-1` with kind `learning`, `skillScopes()` returns:

```ts
["space:space-1", "kind:learning", "shared"]
```

**Defined in:**

- `src/runtime/contracts.ts` as `SkillScope`
- `src/skills/scopes.ts` as `skillScopes()`

**Consumed by:**

- Runtime files under `src/runtime/`
- `test/runtime.test.ts`

## Space

**What it means here:**

A user-visible workspace area with isolated runtime state and one durable identity. In this scaffold, “space” and “workspace” are closely related: the catalog record is called `WorkspaceRecord`, and its `kind` determines what kind of space it is.

**Example:**

A family home assistant space, a personal planning space, a learning space for a repo, and a work space are all spaces.

**Defined through:**

- `src/protocol/spaces.ts`
- `WorkspaceRecord`
- `SpaceKind`

**Consumed by:**

- `src/catalog/workspace-catalog.ts`
- `src/worker/session.ts`
- Runtime files under `src/runtime/`

## SpaceKind

**What it means here:**

The trusted category of a workspace. It controls which runtime is selected. It is stored in the catalog and confirmed by the Session.

**Current values:**

- `family`
- `personal`
- `learning`
- `work`

**Example:**

A workspace with `kind: "learning"` gets `createLearningRuntime()`, not the Family or Work runtime.

**Defined in:**

- `src/protocol/spaces.ts`

**Consumed by:**

- `src/catalog/workspace-catalog.ts`
- `src/spaces/session-identity.ts`
- `src/runtime/create-space-runtime.ts`
- `src/integrations/grants.ts`
- `src/search/policy.ts`

## Tool / ToolSpec

**What it means here:**

A model-facing capability made available to a runtime. In this scaffold `ToolSpec` only has a `name` and `purpose`; real production tools would have typed executors and authorization checks. Definitions live in feature-owned modules under `src/tools/`, while each runtime explicitly selects the definitions it installs.

**Example:**

`home_internet` is available to Family runtime but intentionally absent from Learning runtime.

**Defined in:**

- `src/runtime/contracts.ts` as `ToolSpec`
- `src/tools/family-tools.ts` for Family-only definitions
- `src/tools/github-tools.ts` and `src/tools/shared-tools.ts` for reusable definitions

**Consumed by:**

- Runtime files under `src/runtime/`
- `test/runtime.test.ts`

## Tool selection

**What it means here:**

A runtime directly imports and lists the feature-owned tools it offers. There is no second `SpaceKind` switch, runtime label, global tool filter, or plugin registry.

**Example:**

`createFamilyRuntime()` imports Family-only definitions plus selected shared tools. `createLearningRuntime()` imports the same shared web/schedule/gadget definitions and the single GitHub definition, but never imports Home Internet.

**Defined in:**

- Tool definitions under `src/tools/`
- Explicit composition under `src/runtime/*-runtime.ts`

**Verified by:**

- `test/runtime.test.ts`

## Workspace

**What it means here:**

The catalog-managed record for a space. It has an ID, kind, title, owner, and timestamps. It is the trusted entry point before any Session state is opened.

**Example:**

```ts
{
  id: "learning-1",
  kind: "learning",
  title: "TypeScript Learning",
  ownerId: "user-1",
  createdAt: 123,
  updatedAt: 123
}
```

**Defined in:**

- `src/protocol/spaces.ts` as `WorkspaceRecord`

**Created/loaded by:**

- `src/catalog/workspace-catalog.ts`

**Consumed by:**

- `src/worker/index.ts`
- `src/worker/session.ts`

## Workspace ID

**What it means here:**

The stable identifier used to find the catalog record and address the Session Durable Object instance.

**Example:**

`learning-1` is accepted by `isWorkspaceId()`. A malformed value with unsupported characters should be rejected at creation time.

**Defined in:**

- `src/protocol/spaces.ts` via `isWorkspaceId()`

**Consumed by:**

- `WorkspaceCatalog.create()`
- `routeWorkspaceRequest()`
- `Session`
- `skillScopes()`

## WorkspaceRecord

**What it means here:**

The serialized catalog record for a workspace.

**Fields:**

- `id`: stable workspace ID.
- `kind`: trusted `SpaceKind`.
- `title`: display title.
- `ownerId`: owner user ID.
- `createdAt`: creation timestamp.
- `updatedAt`: update timestamp.

**Defined in:**

- `src/protocol/spaces.ts`

**Consumed by:**

- `WorkspaceCatalogStore`
- `WorkspaceCatalog`
- `routeWorkspaceRequest()`
- `Session.initialize()`

## Notification center

**What it means here:**

One user-scoped inbox across every authorized workspace. It stores bounded projections of committed messages classified as `followup`, `agent`, or `person`, with an exact link back to the authoritative Session entry.

**Defined in:**

- `src/notifications/notification-center.ts`
- `docs/notification-center.md`

## Platform role

**What it means here:**

A server-derived deployment role, either `user` or `admin`. It is separate from workspace roles such as owner/member. The browser may use it to hide navigation, but server checks authorize admin data and mutations.

**Defined in:**

- `src/protocol/access.ts`

## Admin control plane

**What it means here:**

The admin-only projection and management surface for deployment models, declared tools, scoped skills, and bounded analytics. It never returns provider secrets or private workspace transcripts.

**Defined in:**

- `src/admin/admin-control-plane.ts`
- `docs/admin-control-plane.md`

## Product shell

**What it means here:**

The role-aware responsive application chrome: Spaces, Notifications, and Gadgets in primary navigation; Favorites/Recent spaces in the scrolling rail; Connections, Profile, and admin-only Admin in the pinned utility/user area.

**Defined in:**

- `src/ui/navigation.ts`
- `src/ui/shell-layout.ts`
- `docs/product-ui.md`
