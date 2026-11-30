import { skillScopes } from "../skills/scopes.js";
import { webSearchTool } from "../tools/shared-tools.js";
import type { SpaceRuntime, SpaceRuntimeContext } from "./contracts.js";

/** Skeleton policy: finalize retention and sharing rules before production enablement. */
export function createPersonalRuntime(context: SpaceRuntimeContext): SpaceRuntime {
  return {
    kind: "personal",
    systemPrompt: "Assist the owner privately with personal planning and research.",
    tools: [webSearchTool],
    skillScopes: skillScopes(context.workspaceId, "personal"),
    integrationPolicy: { allowed: ["gmail", "github"] },
    searchPolicy: { local: true, crossSpace: "disabled", readableKinds: [], maxResults: 8 },
  };
}
