# Scaffold engineering rules

- Pi Durable is the agent kernel; do not build another agent loop.
- `WorkspaceCatalog` is authoritative for workspace identity and `SpaceKind`.
- One Session Durable Object instance owns one space's runtime state.
- Runtime selection is an exhaustive server-side switch, never model classification.
- Keep tools as ordinary typed executors and composition explicit.
- Validate at entrances, then pass typed values inward.
- Credentials require an explicit space grant and a kind allowlist.
- Search is local by default; cross-space reads are explicit, authorized, bounded, and labeled.
- Notifications are one user-scoped global inbox containing bounded links back to authoritative Session entries.
- Admin routes and data are server-authorized; normal users never receive admin configuration payloads.
- Prefer standard workspace features composed by policy; create kind-specific modules only for genuinely unique behavior.
- Add one independently deployable PR at a time. Do not introduce a plugin framework, service locator, command bus, generic repository, or base Durable Object.
