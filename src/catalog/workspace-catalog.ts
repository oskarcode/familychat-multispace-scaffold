import {
  decodeSpaceKind,
  isWorkspaceId,
  type SpaceKind,
  type WorkspaceRecord,
} from "../protocol/spaces.js";

export interface WorkspaceCatalogStore {
  get(id: string): Promise<WorkspaceRecord | undefined>;
  insert(record: WorkspaceRecord): Promise<void>;
}

/**
 * Control-plane policy. In production the store is the WorkspaceCatalog Durable
 * Object's SQLite table; this scaffold intentionally omits SQL and HTTP details.
 */
export class WorkspaceCatalog {
  constructor(private readonly store: WorkspaceCatalogStore) {}

  async create(input: {
    id: string;
    title: string;
    ownerId: string;
    kind?: SpaceKind;
  }): Promise<WorkspaceRecord> {
    if (!isWorkspaceId(input.id)) throw new Error("Invalid workspace ID");
    const now = Date.now();
    const record: WorkspaceRecord = {
      id: input.id,
      kind: input.kind ?? "family",
      title: input.title,
      ownerId: input.ownerId,
      createdAt: now,
      updatedAt: now,
    };
    await this.store.insert(record);
    return record;
  }

  async require(id: string): Promise<WorkspaceRecord> {
    const record = await this.store.get(id);
    if (record === undefined) throw new Error("Workspace not found");
    return { ...record, kind: decodeSpaceKind(record.kind) };
  }
}
