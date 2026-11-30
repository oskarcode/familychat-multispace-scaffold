# Standard modular features

Most product features are workspace features, not kind features.

## Shared modules

These should have one implementation and be selected by runtime policy:

- conversations and Pi Durable execution;
- attachments;
- schedules;
- notifications;
- search;
- gadgets;
- skills;
- web research;
- integration grants;
- workspace membership;
- analytics and admin projections.

A feature module owns its contract and behavior. Runtime files only compose it.

```text
feature implementation
  → ordinary tool/UI adapter
  → explicit runtime selection
  → workspace-bound dependencies
```

## Kind-specific policy

Kinds should differ primarily through:

- prompt;
- selected shared capabilities;
- allowed integrations;
- skill scopes;
- search/sharing/retention policy.

Only genuinely unique behavior gets a kind-owned module. Examples include Family Home Internet controls or Learning coaching policy. Do not create `family-attachments`, `learning-attachments`, and `work-attachments` when one workspace-scoped attachment module is sufficient.

## Extension rule

Add a new module only when it owns a real policy, state boundary, external adapter, or useful test seam. Do not add a plugin registry, service locator, base Durable Object, command bus, or generic repository to make the folders appear uniform.
