# Behavior-preserving PR plan

## PR 1 — Durable identity only

- add `SpaceKind`
- decode missing kinds as `family`
- store kind in WorkspaceCatalog
- initialize Session kind once
- fail on mismatch
- do not change prompts, tools, models, routes, or UI behavior

## PR 2 — Name current behavior

- move the existing composition behind `createFamilyRuntime()`
- add `createSpaceRuntime()` with only the Family path enabled
- preserve exact tool schemas and prompt text

## PR 3 — Scoped skills

- resolve `space:<id> → kind:<kind> → shared`
- retain current shared skills
- keep hub IDs server-selected

## PR 4 — Integration grants

- add explicit workspace grants
- require both grant and kind allowlist
- keep OAuth credentials in the existing Integrations owner

## PR 5 — Central notification contracts

- emit bounded notices only after visible entries commit
- add idempotent user-scoped NotificationHub records
- add exact workspace/conversation/message deep links
- preserve existing push delivery as another channel

## PR 6 — Multi-space application shell

- add Spaces, Notifications, and Gadgets primary navigation
- keep Favorites/Recent spaces in one scrolling sidebar region
- add Cloudflare OS-style pinned utility/user strip
- add mobile overlay drawer and single-pane workspace routes

## PR 7 — Admin control plane

- derive server-authorized platform role
- expose bounded model, tool, skill, and analytics views
- add enable/disable mutations that can only narrow code-declared capabilities
- keep secrets and private workspace content out of admin payloads

## PR 8 — Learning runtime

- adapt learning prompt and skills
- reuse current Pi, web, GitHub, attachment, schedule, search, and gadget features
- do not migrate obsolete runtime code or historical state

## Later

Enable Personal and Work only after their retention, connector, sharing, and cross-space policies are approved.

Each PR must remain deployable, preserve serialized contracts, add focused tests, and avoid unrelated cleanup.
