import type { ToolSpec } from "../runtime/contracts.js";

/** One definition reused only by runtimes that explicitly install and grant GitHub. */
export const githubReadTool = {
  name: "github_read",
  purpose: "Read explicitly granted repositories and project history",
} as const satisfies ToolSpec;
