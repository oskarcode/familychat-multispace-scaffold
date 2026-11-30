import type { WorkspaceCatalog } from "../catalog/workspace-catalog.js";
import { createSpaceRuntime } from "../runtime/create-space-runtime.js";
import type { SpaceRuntime } from "../runtime/contracts.js";
import { establishSessionKind, type SessionIdentityStore } from "../spaces/session-identity.js";

/** Execution-plane skeleton: one instance per workspace, with isolated durable state. */
export class Session {
  private runtime: SpaceRuntime | undefined;

  constructor(
    private readonly workspaceId: string,
    private readonly catalog: WorkspaceCatalog,
    private readonly identityStore: SessionIdentityStore,
  ) {}

  async initialize(): Promise<SpaceRuntime> {
    const workspace = await this.catalog.require(this.workspaceId);
    const kind = await establishSessionKind(workspace.kind, this.identityStore);
    this.runtime = createSpaceRuntime(kind, {
      workspaceId: workspace.id,
      ownerId: workspace.ownerId,
    });

    // Production continuation:
    // 1. Install only this runtime's Pi extensions/tools/sections.
    // 2. Open Pi Harness on this Session DO's SQLite storage.
    // 3. Restore task watches, sockets, alarms, attachments, and gadgets.
    return this.runtime;
  }

  currentRuntime(): SpaceRuntime {
    if (this.runtime === undefined) throw new Error("Session is not initialized");
    return this.runtime;
  }
}
