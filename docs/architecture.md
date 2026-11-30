# Architecture

## Control plane and execution plane

```text
Cloudflare Access
        │ verified identity
        ▼
Worker edge
        │ workspace ID
        ▼
WorkspaceCatalog
  - title and lifecycle
  - owner and members
  - immutable SpaceKind
        │ authorized workspace record
        ▼
Session DO instance
  - confirms durable Session kind
  - owns conversations and Pi state
  - owns tasks, schedules, gadgets, and attachments
        │ trusted kind
        ▼
createSpaceRuntime(kind, context)
  - prompt
  - tools
  - skill scopes
  - integration policy
  - search policy
        │
        ▼
Pi Durable Harness

Global product services
  - NotificationHub: one user inbox across all spaces
  - AdminControlPlane: admin-only bounded config/analytics
  - Integrations: credentials and provider clients
```

The authenticated UI projects these owners through one responsive application shell: Spaces, Notifications, and Gadgets in primary navigation; Connections, Profile, and admin-only Admin in the pinned utility/user area.

`WorkspaceCatalog` answers **which space is this and who may enter?**

`Session` answers **what durable work and state belong to this space?**

Pi Durable answers **how do conversations, tools, tasks, recovery, compaction, and streaming execute durably?**

## Dependency direction

```text
worker → catalog + runtime + protocol
runtime → protocol + tools + skills
notifications/admin/UI policies → protocol and explicit owner APIs
integration/search policies → protocol + runtime contracts
protocol → nothing platform-specific
```

The browser may consume `protocol`, but it may not select runtime kind or supply trusted membership.

## Durable identity rule

The catalog stores the authoritative kind. Session stores the kind it was initialized with. On startup:

1. read the catalog kind
2. read the Session kind
3. if Session kind is absent, persist the catalog kind
4. if they agree, continue
5. if they disagree, fail closed

Changing the catalog must never silently reinterpret an established Session. Create a new space instead.

## Runtime rule

`createSpaceRuntime()` is the only kind dispatcher. Each runtime imports feature-owned tool definitions and lists its capabilities directly. Shared definitions such as web search exist once, but no second kind switch or global tool filter decides where they appear. This keeps prompt and tool schemas small and makes security review direct.

`IntegrationPolicy.allowed` is the maximum capability a kind may receive. A workspace grant decides whether an optional integration tool is installed, and the executor rechecks requester authorization. The runtime object is not a plugin container or security sandbox.

## State ownership

| State | Owner |
|---|---|
| Workspace identity, kind, members | WorkspaceCatalog |
| Conversations and Pi documents | Session/Pi Durable |
| Tasks and schedules | Session/Pi Durable |
| Gadgets and attachment metadata | Session |
| OAuth credentials | Integrations DO |
| Space integration grants | Session or catalog, chosen once in production |
| Shared and scoped skill files | Fixed Skill Hub instances |
| Cross-space notification inbox/read state | NotificationHub |
| Deployment model/tool/skill overrides | Admin configuration owner |
| Analytics views | Bounded projections from platform telemetry and state owners |

## Security boundaries

- Cloudflare Access establishes identity.
- Catalog membership is checked before Session state access.
- Workspace ID determines trusted kind server-side.
- Credentials do not grant ambient capability.
- Tool availability requires both kind policy and a space grant.
- Cross-space search requires explicit intent and target authorization.
- Work data is isolated by default.
- Notification rows contain bounded previews and source IDs, not copied transcripts.
- Admin is authorized server-side; hiding its navigation is only a UI convenience.
- Admin configuration can narrow declared capabilities but cannot install arbitrary executable code.
