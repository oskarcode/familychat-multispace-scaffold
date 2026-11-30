/** Inert contracts shared by the browser, Worker, and Durable Objects. */
export const SPACE_KINDS = ["family", "personal", "learning", "work"] as const;
export type SpaceKind = (typeof SPACE_KINDS)[number];

export type WorkspaceRole = "owner" | "member";

export interface WorkspaceRecord {
  readonly id: string;
  readonly kind: SpaceKind;
  readonly title: string;
  readonly ownerId: string;
  readonly createdAt: number;
  readonly updatedAt: number;
}

/** Existing rows without a kind migrate as Family spaces. */
export function decodeSpaceKind(value: unknown): SpaceKind {
  return typeof value === "string" && (SPACE_KINDS as readonly string[]).includes(value)
    ? (value as SpaceKind)
    : "family";
}

export function isWorkspaceId(value: unknown): value is string {
  return typeof value === "string" && /^[a-z0-9][a-z0-9_-]{0,127}$/iu.test(value);
}
