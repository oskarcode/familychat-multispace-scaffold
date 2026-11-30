import type { SpaceKind } from "../protocol/spaces.js";
import type { IntegrationId, IntegrationPolicy } from "../runtime/contracts.js";

export interface SpaceIntegrationGrant {
  readonly workspaceId: string;
  readonly integrationId: IntegrationId;
  readonly enabled: boolean;
}

/** A connected credential is usable only when both policy and space grant allow it. */
export function integrationAvailable(
  kind: SpaceKind,
  policy: IntegrationPolicy,
  grant: SpaceIntegrationGrant | undefined,
): boolean {
  return grant?.enabled === true && policy.allowed.includes(grant.integrationId) && kindAllowed(kind, grant.integrationId);
}

function kindAllowed(kind: SpaceKind, integration: IntegrationId): boolean {
  const allowlist: Readonly<Record<SpaceKind, readonly IntegrationId[]>> = {
    family: ["family-ai", "gmail", "github", "cloudflare"],
    personal: ["gmail", "github"],
    learning: ["github"],
    work: ["github"],
  };
  return allowlist[kind].includes(integration);
}
