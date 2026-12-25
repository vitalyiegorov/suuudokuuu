/** True when the workspace may carry a `src/index.ts`: listed in `packageWorkspaces`, or under `packages/` by default. */
export function isPackageWorkspace(
  workspace: string,
  packageWorkspaces: readonly string[] | null,
): boolean {
  if (packageWorkspaces === null) {
    return workspace.startsWith("packages/");
  }
  return packageWorkspaces.includes(workspace);
}
