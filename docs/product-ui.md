# Multi-space product shell

This scaffold uses Cloudflare OS as a layout reference, not as code to copy. The product remains a conversation-first multi-space agent with FamilyChat's mobile requirements.

## Information architecture

```text
Authenticated application shell
├── Primary navigation
│   ├── Spaces
│   ├── Notifications · unread badge
│   └── Gadgets
├── Scrolling workspace area
│   ├── Favorites
│   └── Recent spaces grouped or labeled by kind
└── Pinned utility area
    ├── Connections
    ├── Theme
    └── User menu
        ├── Profile
        └── Admin · admins only
```

Normal users see Spaces/chat, Notifications, Gadgets, Connections, and Profile. They never receive admin configuration routes or payloads.

## What is borrowed from Cloudflare OS

The reference AppShell and Sidebar use:

- a persistent collapsible desktop rail;
- a mobile overlay drawer instead of squeezing the rail;
- pinned brand and primary navigation;
- a single scrolling Favorites/Recent workspace region;
- a pinned bottom utility strip;
- Admin surfaced from the user menu rather than crowding primary navigation;
- a separate `/admin` route with a server-minted admin capability;
- gadget rendering inside the workspace experience, with fullscreen treatment where appropriate;
- sandboxed gadget UI connected through Cap'n Web RPC.

FamilyChat customization adds Notifications as primary navigation and treats a workspace as a container of many conversations rather than Cloudflare OS's gadget-centric workspace model.

## Desktop workspace

```text
┌──────────── sidebar ────────────┬──── conversations ────┬──────── active view ────────┐
│ Spaces                          │ Search                 │ Workspace title / actions  │
│ Notifications  4               │ Conversation A         │                            │
│ Gadgets                         │ Conversation B         │ Chat transcript            │
│                                 │ Conversation C         │ or gadget detail pane      │
│ Favorites                       │                        │                            │
│ Recent spaces                   │                        │ Composer                    │
│                                 │                        │                            │
│ Connections · Theme · User      │                        │                            │
└─────────────────────────────────┴────────────────────────┴────────────────────────────┘
```

The third pane displays chat by default. Opening an inline gadget may replace the detail pane or enter fullscreen. The global Gadgets page is a library; authoritative gadget state still belongs to its workspace Session.

## Mobile workspace

```text
┌─────────────────────────────┐
│ ☰  Workspace title      ⋯   │
├─────────────────────────────┤
│                             │
│ single active route         │
│                             │
│ conversation list           │
│ OR chat                     │
│ OR notification center      │
│ OR full-screen gadget       │
│                             │
└─────────────────────────────┘
```

Mobile rules:

- the sidebar becomes an overlay drawer;
- navigation closes the drawer automatically;
- chat remains a single readable pane;
- back navigation returns from chat to conversations, then to spaces;
- gadget UI uses a full-screen route with a visible close/back action;
- notification rows retain large touch targets and never rely on hover;
- admin tables become stacked cards with explicit edit drawers.

## Routes

```text
/                                           spaces home
/notifications                              central inbox
/gadgets                                    accessible gadget library
/spaces/:workspaceId                        workspace conversation list
/spaces/:workspaceId/conversations/:id      chat
/spaces/:workspaceId/gadgets/:gadgetId      gadget
/connections                                user-visible integration grants
/profile                                    user settings
/admin                                      admin-only control plane
```

The browser may hide routes for usability, but the server independently authorizes every route and resource.
