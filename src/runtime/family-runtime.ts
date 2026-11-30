import { skillScopes } from "../skills/scopes.js";
import { toolsForRuntime } from "../tools/runtime-tools.js";
import type { SpaceRuntime, SpaceRuntimeContext } from "./contracts.js";

/** Existing FamilyChat behavior moves here unchanged before other kinds are enabled. */
export function createFamilyRuntime(context: SpaceRuntimeContext): SpaceRuntime {
  return {
    kind: "family",
    systemPrompt: "You are the private, practical assistant for this family workspace.",
    tools: toolsForRuntime("family"),
    skillScopes: skillScopes(context.workspaceId, "family"),
    integrationPolicy: { allowed: ["family-ai", "gmail", "github", "cloudflare"] },
    searchPolicy: {
      local: true,
      crossSpace: "explicit",
      readableKinds: ["family", "learning", "personal"],
      maxResults: 8,
    },
  };
}
