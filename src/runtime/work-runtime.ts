import { skillScopes } from "../skills/scopes.js";
import { toolsForRuntime } from "../tools/runtime-tools.js";
import type { SpaceRuntime, SpaceRuntimeContext } from "./contracts.js";

/** Skeleton policy: Work remains isolated until its connector and retention rules are approved. */
export function createWorkRuntime(context: SpaceRuntimeContext): SpaceRuntime {
  return {
    kind: "work",
    systemPrompt: "Assist with authorized work in this isolated workspace.",
    tools: toolsForRuntime("work"),
    skillScopes: skillScopes(context.workspaceId, "work"),
    integrationPolicy: { allowed: ["github"] },
    searchPolicy: { local: true, crossSpace: "disabled", readableKinds: [], maxResults: 8 },
  };
}
