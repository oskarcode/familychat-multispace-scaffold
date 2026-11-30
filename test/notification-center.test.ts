import { describe, expect, it } from "vitest";
import {
  notificationFromCommittedMessage,
  notificationsByKind,
  notificationTarget,
} from "../src/notifications/notification-center.js";

const base = {
  recipientUserId: "user-1",
  workspaceId: "learning-pi",
  workspaceTitle: "Learn Pi",
  conversationId: 7,
  conversationTitle: "Durable tasks",
  entryId: 42,
  preview: "The review is ready.",
  createdAt: 100,
} as const;

describe("central notification center", () => {
  it("creates an idempotent item with an exact source link", () => {
    const item = notificationFromCommittedMessage({ ...base, kind: "agent" });
    expect(item.id).toBe("user-1:learning-pi:7:42");
    expect(notificationTarget(item)).toBe("/spaces/learning-pi/conversations/7?message=42");
  });

  it("groups follow-up, agent, and person messages", () => {
    const items = (["followup", "agent", "person"] as const).map((kind, entryId) =>
      notificationFromCommittedMessage({ ...base, kind, entryId }),
    );
    const grouped = notificationsByKind(items);
    expect(grouped.followup).toHaveLength(1);
    expect(grouped.agent).toHaveLength(1);
    expect(grouped.person).toHaveLength(1);
  });
});
