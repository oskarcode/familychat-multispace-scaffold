import { requireAdmin, type RequestPrincipal } from "../protocol/access.js";
import type { SpaceKind } from "../protocol/spaces.js";

export const ADMIN_SECTIONS = ["overview", "models", "tools", "skills", "analytics"] as const;
export type AdminSection = (typeof ADMIN_SECTIONS)[number];

export interface ModelAdminView {
  readonly id: string;
  readonly provider: string;
  readonly enabled: boolean;
  readonly allowedKinds: readonly SpaceKind[];
  readonly defaultForKinds: readonly SpaceKind[];
}

export interface ToolAdminView {
  readonly name: string;
  readonly enabled: boolean;
  readonly allowedKinds: readonly SpaceKind[];
  readonly requiresGrant: boolean;
}

export interface SkillAdminView {
  readonly scope: `space:${string}` | `kind:${SpaceKind}` | "shared";
  readonly name: string;
  readonly enabled: boolean;
  readonly healthy: boolean;
}

export interface AnalyticsAdminView {
  readonly periodStart: number;
  readonly periodEnd: number;
  readonly activeWorkspaces: number;
  readonly modelRequests: number;
  readonly toolCalls: number;
  readonly failedRuns: number;
}

export interface AdminSnapshot {
  readonly models: readonly ModelAdminView[];
  readonly tools: readonly ToolAdminView[];
  readonly skills: readonly SkillAdminView[];
  readonly analytics: AnalyticsAdminView;
}

export interface AdminConfigStore {
  read(): Promise<AdminSnapshot>;
  setModelEnabled(id: string, enabled: boolean): Promise<void>;
  setToolEnabled(name: string, enabled: boolean): Promise<void>;
  setSkillEnabled(scope: SkillAdminView["scope"], name: string, enabled: boolean): Promise<void>;
}

/** Admin UI receives bounded configuration views, never provider secrets or OAuth tokens. */
export class AdminControlPlane {
  constructor(private readonly store: AdminConfigStore) {}

  async snapshot(principal: RequestPrincipal): Promise<AdminSnapshot> {
    requireAdmin(principal);
    return this.store.read();
  }

  async setModelEnabled(
    principal: RequestPrincipal,
    id: string,
    enabled: boolean,
  ): Promise<void> {
    requireAdmin(principal);
    await this.store.setModelEnabled(id, enabled);
  }

  /** Configuration can narrow code-declared tools; it cannot install arbitrary executable code. */
  async setToolEnabled(
    principal: RequestPrincipal,
    name: string,
    enabled: boolean,
  ): Promise<void> {
    requireAdmin(principal);
    await this.store.setToolEnabled(name, enabled);
  }

  async setSkillEnabled(
    principal: RequestPrincipal,
    scope: SkillAdminView["scope"],
    name: string,
    enabled: boolean,
  ): Promise<void> {
    requireAdmin(principal);
    await this.store.setSkillEnabled(scope, name, enabled);
  }
}
