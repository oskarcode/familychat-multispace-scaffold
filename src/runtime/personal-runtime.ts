import { skillScopes } from "../skills/scopes.js";
import type { SpaceRuntime, SpaceRuntimeContext } from "./contracts.js";

/** Skeleton policy: finalize retention and sharing rules before production enablement. */
export function createPersonalRuntime(context: SpaceRuntimeContext): SpaceRuntime {
  return {
    kind: "personal",
    systemPrompt: "Assist the owner privately with personal planning and research.",
    tools: [{ name: "web_search", purpose: "Research current public information" }],
    skillScopes: skillScopes(context.workspaceId, "personal"),
    integrationPolicy: { allowed: ["gmail", "github"] },
    searchPolicy: { local: true, crossSpace: "disabled", readableKinds: [], maxResults: 8 },
  };
}
