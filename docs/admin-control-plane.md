# Admin control plane

Admin is deployment management, not ordinary workspace navigation. Following the Cloudflare OS placement, it appears inside the pinned user menu for administrators and opens a dedicated `/admin` route.

## Authorization

```text
Cloudflare Access identity
  → server-derived PlatformRole
  → admin capability/check
  → AdminControlPlane
```

Hiding the menu item is not authorization. Normal users cannot fetch admin snapshots or call mutations. Admin payloads never contain API keys, OAuth tokens, refresh tokens, or raw prompts containing private workspace data.

## Admin sections

### Overview

- deployment health;
- active workspace count by kind;
- model requests and failures;
- tool-call volume and errors;
- storage or runtime warnings.

### Models

- configured provider/model ID;
- enabled status;
- allowed kinds;
- default model by kind;
- fallback order and health;
- bounded usage and failure analytics.

Secrets remain in Worker secrets or the appropriate credential owner.

### Tools

- code-declared tool name and purpose;
- enabled/disabled override;
- kinds allowed to install it;
- whether a workspace grant is required;
- call/error counts.

Admin configuration may narrow code-declared capabilities. It cannot upload arbitrary executable tools or bypass executor authorization.

### Skills

- shared, kind, and space scopes;
- skill name and enabled status;
- source/health summary;
- refresh or disable operations;
- usage counts.

### Analytics

- period selector;
- active users and spaces;
- model requests, latency, tokens, and failures;
- tool calls and failures;
- notification delivery summary;
- gadget load/test failures.

Analytics are bounded aggregates from platform telemetry and authoritative owners. The admin page does not become a duplicate event warehouse.

## Configuration ownership

A future deployment-global `AdminConfig` Durable Object may own mutable overrides if the feature needs them. Code remains the capability ceiling:

```text
code declares model/tool/skill
  AND admin enables it
  AND kind policy allows it
  AND workspace grant allows it
  AND requester authorization passes
```

The scaffold's `AdminControlPlane` demonstrates bounded views and mutations without selecting a storage implementation prematurely.
