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

## PR 5 — Learning runtime

- adapt learning prompt and skills
- reuse current Pi, web, GitHub, attachment, schedule, search, and gadget features
- do not migrate obsolete runtime code or historical state

## Later

Enable Personal and Work only after their retention, connector, sharing, and cross-space policies are approved.

Each PR must remain deployable, preserve serialized contracts, add focused tests, and avoid unrelated cleanup.
