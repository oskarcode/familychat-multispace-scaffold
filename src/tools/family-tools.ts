import type { ToolSpec } from "../runtime/contracts.js";

/** Family-only model-facing capabilities; production exports become narrow tool factories. */
export const familyToolSpecs = [
  { name: "family_ai_search", purpose: "Search private family records" },
  { name: "gmail_read", purpose: "Read connected family mail" },
  {
    name: "home_internet",
    purpose: "Use narrow owner-confirmed home controls",
  },
] as const satisfies readonly ToolSpec[];
