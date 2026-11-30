import { skillScopes } from "../skills/scopes.js";
import { githubReadTool } from "../tools/github-tools.js";
import { gadgetTool, scheduleTool, webSearchTool } from "../tools/shared-tools.js";
import type { SpaceRuntime, SpaceRuntimeContext } from "./contracts.js";

/** Learning policy reuses shared infrastructure without importing the old app runtime. */
export function createLearningRuntime(context: SpaceRuntimeContext): SpaceRuntime {
  return {
    kind: "learning",
    systemPrompt: "Teach interactively: assess understanding, use evidence, and advance one clear step at a time.",
    tools: [githubReadTool, webSearchTool, scheduleTool, gadgetTool],
    skillScopes: skillScopes(context.workspaceId, "learning"),
    integrationPolicy: { allowed: ["github"] },
    searchPolicy: {
      local: true,
      crossSpace: "explicit",
      readableKinds: ["learning"],
      maxResults: 8,
    },
  };
}
