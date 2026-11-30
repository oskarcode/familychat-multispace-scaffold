export interface ShellLayout {
  readonly desktop: {
    readonly sidebar: "persistent-collapsible";
    readonly workspaceBody: "conversation-list-chat-detail";
    readonly gadgetPlacement: "workspace-detail-pane-or-fullscreen";
  };
  readonly mobile: {
    readonly sidebar: "overlay-drawer";
    readonly workspaceBody: "single-pane-route";
    readonly gadgetPlacement: "full-screen-route";
  };
}

/** Cloudflare OS shell pattern with a mobile-first single-pane workspace customization. */
export const shellLayout: ShellLayout = {
  desktop: {
    sidebar: "persistent-collapsible",
    workspaceBody: "conversation-list-chat-detail",
    gadgetPlacement: "workspace-detail-pane-or-fullscreen",
  },
  mobile: {
    sidebar: "overlay-drawer",
    workspaceBody: "single-pane-route",
    gadgetPlacement: "full-screen-route",
  },
};
