import { describe, expect, it } from "vitest";
import { createSpaceRuntime } from "../src/runtime/create-space-runtime.js";

const context = { workspaceId: "space-1", ownerId: "owner-1" } as const;

describe("space runtime composition", () => {
  it("keeps Family-only tools out of Learning", () => {
    const family = createSpaceRuntime("family", context);
    const learning = createSpaceRuntime("learning", context);

    expect(family.tools.map(({ name }) => name)).toContain("home_internet");
    expect(learning.tools.map(({ name }) => name)).not.toContain("home_internet");
    expect(learning.integrationPolicy.allowed).toEqual(["github"]);
  });

  it("selects skill scopes from nearest to broadest", () => {
    expect(createSpaceRuntime("learning", context).skillScopes).toEqual([
      "space:space-1",
      "kind:learning",
      "shared",
    ]);
  });
});
