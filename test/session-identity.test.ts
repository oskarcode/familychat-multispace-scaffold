import { describe, expect, it } from "vitest";
import type { SpaceKind } from "../src/protocol/spaces.js";
import { establishSessionKind } from "../src/spaces/session-identity.js";

class MemoryIdentityStore {
  constructor(public kind?: SpaceKind) {}
  async readKind(): Promise<SpaceKind | undefined> {
    return this.kind;
  }
  async writeKind(kind: SpaceKind): Promise<void> {
    this.kind = kind;
  }
}

describe("Session durable kind", () => {
  it("initializes an empty Session from the catalog", async () => {
    const store = new MemoryIdentityStore();
    await expect(establishSessionKind("learning", store)).resolves.toBe("learning");
    expect(store.kind).toBe("learning");
  });

  it("fails closed on catalog/Session disagreement", async () => {
    const store = new MemoryIdentityStore("work");
    await expect(establishSessionKind("family", store)).rejects.toThrow("Space kind mismatch");
  });
});
