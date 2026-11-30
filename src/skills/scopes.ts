import type { SpaceKind } from "../protocol/spaces.js";
import type { SkillScope } from "../runtime/contracts.js";

/** Nearest skill wins: space-local, then kind-local, then shared. */
export function skillScopes(workspaceId: string, kind: SpaceKind): readonly SkillScope[] {
  return [`space:${workspaceId}`, `kind:${kind}`, "shared"];
}
