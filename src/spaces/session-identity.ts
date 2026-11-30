import type { SpaceKind } from "../protocol/spaces.js";

export interface SessionIdentityStore {
  readKind(): Promise<SpaceKind | undefined>;
  writeKind(kind: SpaceKind): Promise<void>;
}

/** Initialize once; catalog/Session disagreement is a security failure, not a migration. */
export async function establishSessionKind(
  catalogKind: SpaceKind,
  store: SessionIdentityStore,
): Promise<SpaceKind> {
  const storedKind = await store.readKind();
  if (storedKind === undefined) {
    await store.writeKind(catalogKind);
    return catalogKind;
  }
  if (storedKind !== catalogKind) {
    throw new Error(`Space kind mismatch: catalog=${catalogKind}, session=${storedKind}`);
  }
  return storedKind;
}
