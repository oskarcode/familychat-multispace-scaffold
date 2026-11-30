import { skillScopes } from "../skills/scopes.js";
import type { SpaceRuntime, SpaceRuntimeContext } from "./contracts.js";

/** Existing FamilyChat behavior moves here unchanged before other kinds are enabled. */
export function createFamilyRuntime(context: SpaceRuntimeContext): SpaceRuntime {
  return {
    kind: "family",
    systemPrompt: "You are the private, practical assistant for this family workspace.",
    tools: [
      { name: "family_ai_search", purpose: "Search private family records" },
      { name: "gmail_read", purpose: "Read connected family mail" },
      { name: "home_internet", purpose: "Use narrow owner-confirmed home controls" },
      { name: "schedule", purpose: "Create durable reminders" },
      { name: "gadget", purpose: "Build workspace-scoped RPC gadgets" },
      { name: "web_search", purpose: "Research current public information" },
    ],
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
