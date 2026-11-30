import type { PlatformRole } from "../protocol/access.js";

export type PrimaryDestination = "home" | "notifications" | "gadgets";
export type UtilityDestination = "connections" | "profile" | "admin";

export interface NavigationItem<Id extends string = string> {
  readonly id: Id;
  readonly label: string;
  readonly path: string;
}

const primary: readonly NavigationItem<PrimaryDestination>[] = [
  { id: "home", label: "Spaces", path: "/" },
  { id: "notifications", label: "Notifications", path: "/notifications" },
  { id: "gadgets", label: "Gadgets", path: "/gadgets" },
];

/** Mirrors Cloudflare OS: admin stays in the pinned utility/user area, not primary navigation. */
export function navigationFor(role: PlatformRole): {
  readonly primary: readonly NavigationItem<PrimaryDestination>[];
  readonly utility: readonly NavigationItem<UtilityDestination>[];
} {
  return {
    primary,
    utility: [
      { id: "connections", label: "Connections", path: "/connections" },
      { id: "profile", label: "Profile", path: "/profile" },
      ...(role === "admin"
        ? ([{ id: "admin", label: "Admin", path: "/admin" }] as const)
        : []),
    ],
  };
}

export const workspaceRoutes = {
  chat: "/spaces/:workspaceId/conversations/:conversationId",
  gadget: "/spaces/:workspaceId/gadgets/:gadgetId",
} as const;
