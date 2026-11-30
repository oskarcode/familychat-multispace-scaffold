# Adding a space kind

Follow one visible path; do not create a parallel application.

1. Add the literal to `SPACE_KINDS` in `src/protocol/spaces.ts`.
2. Define when the server may create that kind.
3. Add its scoped tool list in `src/tools/runtime-tools.ts`.
4. Add one runtime file with its prompt, scoped tools, skill scopes, integration policy, and search policy.
5. Add one exhaustive case in `createSpaceRuntime()`.
6. Add its integration allowlist in `src/integrations/grants.ts`.
7. Add tests for runtime composition, tool scoping, mismatch behavior, search isolation, and grants.
8. Document retention, sharing, deletion, and owner-only operations before production enablement.

Do not:

- infer kind from title, URL, prompt, or connected services
- let the model choose kind
- let the browser override kind for an existing space
- copy credentials or history from another space
- add a plugin registry for a small fixed union
- add a separate Session class merely because prompts or tools differ
