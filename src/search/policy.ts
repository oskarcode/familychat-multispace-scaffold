import type { SpaceKind } from "../protocol/spaces.js";
import type { SearchPolicy } from "../runtime/contracts.js";

export interface CrossSpaceSearchRequest {
  readonly sourceWorkspaceId: string;
  readonly targetWorkspaceId: string;
  readonly targetKind: SpaceKind;
  readonly explicitUserIntent: boolean;
  readonly requesterCanReadTarget: boolean;
}

/** Cross-space search is a bounded bridge, never an ambient universal tool. */
export function canSearchAcrossSpaces(
  policy: SearchPolicy,
  request: CrossSpaceSearchRequest,
): boolean {
  return (
    request.sourceWorkspaceId !== request.targetWorkspaceId &&
    policy.crossSpace === "explicit" &&
    request.explicitUserIntent &&
    request.requesterCanReadTarget &&
    policy.readableKinds.includes(request.targetKind)
  );
}
