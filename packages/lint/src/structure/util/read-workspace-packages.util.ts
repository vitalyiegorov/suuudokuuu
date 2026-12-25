import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const cache = new Map<string, ReadonlyMap<string, string>>();

function readName(file: string): string | undefined {
  if (!existsSync(file)) {
    return undefined;
  }
  let manifest: unknown;
  try {
    manifest = JSON.parse(readFileSync(file, "utf8"));
  } catch (error) {
    // Fail loudly and name the file: skipping it would let that workspace's imports through.
    throw new Error(`Malformed ${file}`, { cause: error });
  }
  return typeof manifest === "object" &&
    manifest !== null &&
    "name" in manifest &&
    typeof manifest.name === "string"
    ? manifest.name
    : undefined;
}

function listWorkspaces(cwd: string, root: string): readonly string[] {
  if (root === ".") {
    return ["."];
  }
  return existsSync(join(cwd, root))
    ? readdirSync(join(cwd, root)).map((name) => `${root}/${name}`)
    : [];
}

/** Maps each workspace under `workspaceRoots` (`packages/ui`, or `.`) to its package name, read once per run. */
export function readWorkspacePackages(
  cwd: string,
  workspaceRoots: readonly string[],
): ReadonlyMap<string, string> {
  const key = `${cwd}\n${workspaceRoots.join("\n")}`;
  const cached = cache.get(key);
  if (cached !== undefined) {
    return cached;
  }
  const packages = new Map<string, string>();
  for (const root of workspaceRoots) {
    for (const workspace of listWorkspaces(cwd, root)) {
      const name = readName(join(cwd, workspace, "package.json"));
      if (name !== undefined) {
        packages.set(workspace, name);
      }
    }
  }
  cache.set(key, packages);
  return packages;
}
