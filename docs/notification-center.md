# Central notification center

Notifications are consolidated into one sidebar destination instead of being managed inside every workspace or conversation.

## Types

| Type | Meaning | Example |
|---|---|---|
| `followup` | Durable reminder or proactive follow-up | “Review the lesson tomorrow” |
| `agent` | Agent-authored result or completed background work | “The report is ready” |
| `person` | Message from another workspace member | “Kaitlin replied in Vacation plans” |

## Row content

Every item contains:

- type icon and label;
- bounded preview;
- actor name when relevant;
- workspace title;
- conversation title;
- timestamp and read state;
- exact workspace, conversation, and entry identifiers.

Selecting a row opens:

```text
/spaces/<workspaceId>/conversations/<conversationId>?message=<entryId>
```

The client opens the workspace, selects the conversation, loads the necessary transcript page, focuses the exact message, and marks the notification read.

## Backend ownership

```text
committed visible Session entry
        │ bounded notice with stable ID
        ▼
NotificationHub("global")
  SQLite by recipient user
  - item identity
  - type
  - source IDs/titles
  - bounded preview
  - created/read timestamps
        │
        ▼
/notifications
```

The NotificationHub does not copy the transcript, tool arguments, attachment bytes, or prompts. The source Session remains authoritative. If the user loses workspace membership, navigation rechecks access and the item can be removed or shown as unavailable.

The stable identifier is:

```text
recipientUserId:workspaceId:conversationId:entryId
```

This makes retrying Session publication idempotent.

## User controls

The first version has global controls rather than per-conversation notification UI:

- filter by All, Follow-ups, Agent, or People;
- unread only;
- mark one read;
- mark all read;
- optional global type preferences later.

Push delivery can still use the same NotificationHub record. The centralized inbox is authoritative for in-product unread state; push is only another delivery channel.
