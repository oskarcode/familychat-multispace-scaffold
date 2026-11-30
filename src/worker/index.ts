import type { WorkspaceCatalog } from "../catalog/workspace-catalog.js";
import type { RequestPrincipal } from "../protocol/access.js";
import type { Session } from "./session.js";

export interface AuthenticatedRequest extends RequestPrincipal {
  readonly workspaceId: string;
}

/** Stateless edge skeleton: authenticate, authorize in catalog, then address the Session by workspace ID. */
export async function routeWorkspaceRequest(
  request: AuthenticatedRequest,
  catalog: WorkspaceCatalog,
  getSession: (workspaceId: string) => Session,
): Promise<unknown> {
  const workspace = await catalog.require(request.workspaceId);

  // Production code checks membership, not only ownership, before obtaining state.
  if (workspace.ownerId !== request.userId) throw new Error("Workspace not found");

  const session = getSession(workspace.id);
  const runtime = await session.initialize();
  return { workspace, runtimeKind: runtime.kind };
}
