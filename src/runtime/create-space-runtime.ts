import type { SpaceKind } from "../protocol/spaces.js";
import type { SpaceRuntime, SpaceRuntimeContext } from "./contracts.js";
import { createFamilyRuntime } from "./family-runtime.js";
import { createLearningRuntime } from "./learning-runtime.js";
import { createPersonalRuntime } from "./personal-runtime.js";
import { createWorkRuntime } from "./work-runtime.js";

/** Deterministic server-side routing; no model classifier and no user-authored plugins. */
export function createSpaceRuntime(
  kind: SpaceKind,
  context: SpaceRuntimeContext,
): SpaceRuntime {
  switch (kind) {
    case "family":
      return createFamilyRuntime(context);
    case "learning":
      return createLearningRuntime(context);
    case "personal":
      return createPersonalRuntime(context);
    case "work":
      return createWorkRuntime(context);
  }
}
