import type { SpaceKind } from "../protocol/spaces.js";

/** A readable description of one ordinary model-facing tool. */
export interface ToolSpec {
  readonly name: string;
  readonly purpose: string;
}

export interface IntegrationPolicy {
  /** Maximum integrations this kind may use; a workspace grant still controls tool installation. */
  readonly allowed: readonly IntegrationId[];
}

export type IntegrationId = "family-ai" | "gmail" | "github" | "cloudflare";

export interface SearchPolicy {
  readonly local: true;
  readonly crossSpace: "disabled" | "explicit";
  readonly readableKinds: readonly SpaceKind[];
  readonly maxResults: number;
}

export type SkillScope = `space:${string}` | `kind:${SpaceKind}` | "shared";

/**
 * The complete composition selected from trusted durable space identity.
 * Production code materializes this directly into Pi extensions, prompt sections,
 * tools, settings, and HarnessOptions; it is not a second agent framework.
 */
export interface SpaceRuntime {
  readonly kind: SpaceKind;
  readonly systemPrompt: string;
  readonly tools: readonly ToolSpec[];
  readonly skillScopes: readonly SkillScope[];
  readonly integrationPolicy: IntegrationPolicy;
  readonly searchPolicy: SearchPolicy;
}

export interface SpaceRuntimeContext {
  readonly workspaceId: string;
  readonly ownerId: string;
}
