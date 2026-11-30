import type { SpaceKind } from "../protocol/spaces.js";
import type { ToolSpec } from "../runtime/contracts.js";

export type ToolRuntimeScope = `runtime:${SpaceKind}`;

export interface ScopedToolSpec extends ToolSpec {
  readonly scope: ToolRuntimeScope;
}

const familyTools = [
  { scope: "runtime:family", name: "family_ai_search", purpose: "Search private family records" },
  { scope: "runtime:family", name: "gmail_read", purpose: "Read connected family mail" },
  { scope: "runtime:family", name: "home_internet", purpose: "Use narrow owner-confirmed home controls" },
  { scope: "runtime:family", name: "schedule", purpose: "Create durable reminders" },
  { scope: "runtime:family", name: "gadget", purpose: "Build workspace-scoped RPC gadgets" },
  { scope: "runtime:family", name: "web_search", purpose: "Research current public information" },
] as const satisfies readonly ScopedToolSpec[];

const learningTools = [
  { scope: "runtime:learning", name: "github_read", purpose: "Study source code and project history" },
  { scope: "runtime:learning", name: "web_search", purpose: "Research technical sources" },
  { scope: "runtime:learning", name: "schedule", purpose: "Schedule reviews and practice" },
  { scope: "runtime:learning", name: "gadget", purpose: "Build interactive learning aids" },
] as const satisfies readonly ScopedToolSpec[];

const personalTools = [
  { scope: "runtime:personal", name: "web_search", purpose: "Research current public information" },
] as const satisfies readonly ScopedToolSpec[];

const workTools = [
  { scope: "runtime:work", name: "github_read", purpose: "Read explicitly granted work repositories" },
] as const satisfies readonly ScopedToolSpec[];

/** Explicit tool scopes by runtime kind; this is a fixed map, not a plugin registry. */
export function scopedToolsForRuntime(kind: SpaceKind): readonly ScopedToolSpec[] {
  switch (kind) {
    case "family":
      return familyTools;
    case "learning":
      return learningTools;
    case "personal":
      return personalTools;
    case "work":
      return workTools;
  }
}

/** Runtime composition exposes only model-facing tool name/purpose, not internal scope metadata. */
export function toolsForRuntime(kind: SpaceKind): readonly ToolSpec[] {
  return scopedToolsForRuntime(kind).map(({ name, purpose }) => ({ name, purpose }));
}
