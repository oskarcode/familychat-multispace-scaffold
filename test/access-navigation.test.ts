import { describe, expect, it } from "vitest";
import { AdminControlPlane } from "../src/admin/admin-control-plane.js";
import { navigationFor } from "../src/ui/navigation.js";

const emptySnapshot = {
  models: [],
  tools: [],
  skills: [],
  analytics: {
    periodStart: 0,
    periodEnd: 1,
    activeWorkspaces: 0,
    modelRequests: 0,
    toolCalls: 0,
    failedRuns: 0,
  },
} as const;

describe("role-aware product shell", () => {
  it("keeps admin out of normal-user navigation", () => {
    expect(navigationFor("user").utility.map(({ id }) => id)).not.toContain("admin");
    expect(navigationFor("admin").utility.map(({ id }) => id)).toContain("admin");
    expect(navigationFor("user").primary.map(({ id }) => id)).toEqual([
      "home",
      "notifications",
      "gadgets",
    ]);
  });

  it("enforces admin access on the server-facing control plane", async () => {
    const control = new AdminControlPlane({
      read: async () => emptySnapshot,
      setModelEnabled: async () => {},
      setToolEnabled: async () => {},
      setSkillEnabled: async () => {},
    });
    await expect(control.snapshot({ userId: "user-1", role: "user" })).rejects.toThrow(
      "Admin access required",
    );
    await expect(control.snapshot({ userId: "admin-1", role: "admin" })).resolves.toBe(
      emptySnapshot,
    );
  });
});
