export type NotificationKind = "followup" | "agent" | "person";

/** Bounded inbox projection; the authoritative message remains in its workspace Session. */
export interface NotificationItem {
  readonly id: string;
  readonly recipientUserId: string;
  readonly kind: NotificationKind;
  readonly workspaceId: string;
  readonly workspaceTitle: string;
  readonly conversationId: number;
  readonly conversationTitle: string;
  readonly entryId: number;
  readonly actorName?: string;
  readonly preview: string;
  readonly createdAt: number;
  readonly readAt?: number;
}

export interface CommittedMessageNotice {
  readonly recipientUserId: string;
  readonly kind: NotificationKind;
  readonly workspaceId: string;
  readonly workspaceTitle: string;
  readonly conversationId: number;
  readonly conversationTitle: string;
  readonly entryId: number;
  readonly actorName?: string;
  readonly preview: string;
  readonly createdAt: number;
}

const MAX_PREVIEW_CHARACTERS = 180;

/** Stable ID makes Session publication retries idempotent in the global NotificationHub. */
export function notificationFromCommittedMessage(input: CommittedMessageNotice): NotificationItem {
  return {
    ...input,
    id: `${input.recipientUserId}:${input.workspaceId}:${input.conversationId}:${input.entryId}`,
    preview: Array.from(input.preview.trim()).slice(0, MAX_PREVIEW_CHARACTERS).join(""),
  };
}

/** Exact deep link used by the notification center to open and focus the source message. */
export function notificationTarget(item: NotificationItem): string {
  return `/spaces/${encodeURIComponent(item.workspaceId)}/conversations/${item.conversationId}?message=${item.entryId}`;
}

export function notificationsByKind(
  items: readonly NotificationItem[],
): Readonly<Record<NotificationKind, readonly NotificationItem[]>> {
  return {
    followup: items.filter(({ kind }) => kind === "followup"),
    agent: items.filter(({ kind }) => kind === "agent"),
    person: items.filter(({ kind }) => kind === "person"),
  };
}

export interface NotificationCenterStore {
  upsert(item: NotificationItem): Promise<void>;
  list(recipientUserId: string, limit: number): Promise<readonly NotificationItem[]>;
  markRead(recipientUserId: string, notificationId: string, readAt: number): Promise<void>;
}

/** Global NotificationHub policy; storage is indexed by recipient and stable notification ID. */
export class NotificationCenter {
  constructor(private readonly store: NotificationCenterStore) {}

  async publish(input: CommittedMessageNotice): Promise<void> {
    await this.store.upsert(notificationFromCommittedMessage(input));
  }

  inbox(userId: string, limit = 50): Promise<readonly NotificationItem[]> {
    return this.store.list(userId, Math.max(1, Math.min(100, Math.floor(limit))));
  }

  markRead(userId: string, notificationId: string, readAt = Date.now()): Promise<void> {
    return this.store.markRead(userId, notificationId, readAt);
  }
}
