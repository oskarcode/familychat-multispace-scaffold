import type { ToolSpec } from "../runtime/contracts.js";

/** Shared definitions exist once; each runtime explicitly decides which ones to install. */
export const webSearchTool = {
  name: "web_search",
  purpose: "Research current public information",
} as const satisfies ToolSpec;

export const scheduleTool = {
  name: "schedule",
  purpose: "Create durable reminders and reviews",
} as const satisfies ToolSpec;

export const gadgetTool = {
  name: "gadget",
  purpose: "Build workspace-scoped RPC gadgets",
} as const satisfies ToolSpec;
