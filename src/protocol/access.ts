/** Deployment role comes from trusted server-side identity, never a browser field. */
export type PlatformRole = "user" | "admin";

export interface RequestPrincipal {
  readonly userId: string;
  readonly role: PlatformRole;
}

export function requireAdmin(principal: RequestPrincipal): void {
  if (principal.role !== "admin") throw new Error("Admin access required");
}
