# FamilyChat multi-space architecture scaffold

A small, compilable teaching repository showing the **bones** of the proposed FamilyChat extension. It is not a deployable chat application and intentionally omits UI, SQL migrations, OAuth, Cloudflare bindings, and full Pi Durable wiring.

The important path is:

```text
authenticated request
  → WorkspaceCatalog (trusted ID, membership, durable SpaceKind)
  → Session instance addressed by workspace ID
  → catalog/Session kind agreement
  → createSpaceRuntime(kind, context)
  → selected prompts, tools, skills, integration policy, and search policy
  → Pi Durable Harness (production implementation)
```

## Why this repository exists

Use it as a map while extending the real FamilyChat repository. It demonstrates:

- one application and one Session class
- a separate Session Durable Object **instance** per space
- durable, server-authoritative `SpaceKind`
- an explicit runtime switch rather than model classification
- feature-owned tool definitions explicitly composed by each runtime
- space-local → kind-local → shared skill lookup
- explicit integration grants and kind allowlists
- local search by default and explicit cross-space bridges
- catalog/Session identity mismatch failing closed

It does **not** create another agent framework. `SpaceRuntime` is only a readable composition description; production code should translate it directly into Pi Durable tools, extensions, prompt sections, settings, and `HarnessOptions`.

## Read in this order

1. [`docs/architecture.md`](docs/architecture.md)
2. [`docs/glossary.md`](docs/glossary.md)
3. [`docs/backend-infra-mapping.md`](docs/backend-infra-mapping.md)
4. [`src/protocol/spaces.ts`](src/protocol/spaces.ts)
5. [`src/catalog/workspace-catalog.ts`](src/catalog/workspace-catalog.ts)
6. [`src/spaces/session-identity.ts`](src/spaces/session-identity.ts)
7. [`src/worker/session.ts`](src/worker/session.ts)
8. [`src/runtime/create-space-runtime.ts`](src/runtime/create-space-runtime.ts)
9. Tool definitions under `src/tools/`
10. Individual runtime files under `src/runtime/`
11. [`docs/adding-a-space.md`](docs/adding-a-space.md)
12. [`docs/pr-plan.md`](docs/pr-plan.md)

## Source map

```text
src/
├── protocol/       inert serialized contracts
├── catalog/        workspace control-plane policy
├── spaces/         durable space identity rules
├── worker/         edge and Session composition roots
├── runtime/        explicit per-kind composition
├── tools/          feature-owned definitions selected explicitly by runtimes
├── skills/         fixed skill scope ordering
├── integrations/   credential grant policy
└── search/         local and cross-space read policy
```

## Commands

```bash
pnpm install
pnpm check
```

## Deliberate omissions

- no React shell
- no Durable Object SQL implementation
- no Pi model/provider configuration
- no real tool executors
- no credentials or OAuth
- no deployment configuration
- no historical data migration

Those belong in the real project and should be added one behavior-preserving PR at a time.
