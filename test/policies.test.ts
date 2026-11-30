import { describe, expect, it } from "vitest";
import { integrationAvailable } from "../src/integrations/grants.js";
import { canSearchAcrossSpaces } from "../src/search/policy.js";

it("requires both a kind allowlist and an explicit integration grant", () => {
  expect(
    integrationAvailable(
      "learning",
      { allowed: ["github"] },
      { workspaceId: "learning-1", integrationId: "github", enabled: true },
    ),
  ).toBe(true);
  expect(
    integrationAvailable(
      "learning",
      { allowed: ["cloudflare"] },
      { workspaceId: "learning-1", integrationId: "cloudflare", enabled: true },
    ),
  ).toBe(false);
});

describe("cross-space search", () => {
  const policy = {
    local: true,
    crossSpace: "explicit",
    readableKinds: ["learning"],
    maxResults: 8,
  } as const;

  it("requires explicit intent and target authorization", () => {
    expect(
      canSearchAcrossSpaces(policy, {
        sourceWorkspaceId: "family-1",
        targetWorkspaceId: "learning-1",
        targetKind: "learning",
        explicitUserIntent: true,
        requesterCanReadTarget: true,
      }),
    ).toBe(true);

    expect(
      canSearchAcrossSpaces(policy, {
        sourceWorkspaceId: "family-1",
        targetWorkspaceId: "learning-1",
        targetKind: "learning",
        explicitUserIntent: false,
        requesterCanReadTarget: true,
      }),
    ).toBe(false);
  });
});
