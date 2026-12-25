import { statSync } from "node:fs";
import type { LocationInterface } from "../interface/location.interface.ts";

function describe(workspace: string, rest: readonly string[]): LocationInterface {
  const first = rest[0];
  const isArea = (first === "src" || first === "test") && rest.length > 1;
  return {
    workspace,
    area: isArea ? first : "other",
    relative: isArea ? rest.slice(1) : rest,
    repoPath: workspace === "." ? rest.join("/") : `${workspace}/${rest.join("/")}`,
  };
}

/**
 * Finds the workspace, area and relative path of a file or directory, or `undefined` when it is not under `cwd`
 * (the repository root Oxlint runs from) or not inside a workspace.
 * Only the leading path segments below `cwd` may name a workspace root, so a checkout under
 * `/home/apps/...` never matches an ancestor folder.
 * When `workspaceRoots` contains ".", the repository root is a workspace too: `<cwd>/src/...`, `<cwd>/test/...`.
 * Named roots win over ".", so `[".", "tools"]` makes `tools/lint` its own workspace.
 */
export function locate(
  filename: string,
  workspaceRoots: readonly string[],
  cwd: string,
): LocationInterface | undefined {
  const path = filename.replaceAll("\\", "/");
  const prefix = cwd.replaceAll("\\", "/").replace(/\/+$/, "") + "/";
  if (!path.startsWith(prefix)) {
    return undefined;
  }
  const segments = path.slice(prefix.length).split("/");
  const [root, name] = segments;
  if (
    root !== undefined &&
    name !== undefined &&
    workspaceRoots.includes(root) &&
    (segments.length >= 3 || statSync(filename, { throwIfNoEntry: false })?.isDirectory())
  ) {
    return describe(`${root}/${name}`, segments.slice(2));
  }
  return workspaceRoots.includes(".") ? describe(".", segments) : undefined;
}
