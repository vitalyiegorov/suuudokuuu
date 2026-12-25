import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

/** What the boundary rules read from the `package.json` of a workspace. */
interface WorkspacePackage {
  /** The folder (`packages/notes`) when the manifest has no name. */
  readonly name: string;
  /** Subpaths declared in `exports`, such as `@x/field/react`. Patterns, `null` entries and `./src` paths don't count. */
  readonly entryPoints: ReadonlySet<string>;
  /** Names in `dependencies`, `peerDependencies` and `optionalDependencies`. */
  readonly runtimeDependencies: ReadonlySet<string>;
}

const RUNTIME_DEPENDENCY_KEYS = ["dependencies", "peerDependencies", "optionalDependencies"];
const cache = new Map<string, ReadonlyMap<string, WorkspacePackage>>();

const readEntries = (source: unknown, key: string): readonly (readonly [string, unknown])[] => {
  const value: unknown =
    typeof source === "object" && source !== null ? Reflect.get(source, key) : undefined;
  return typeof value === "object" && value !== null ? Object.entries(value) : [];
};

const isEntryPoint = ([key, target]: readonly [string, unknown]): boolean =>
  key.startsWith("./") && !key.includes("*") && !/^\.\/src(\/|$)/.test(key) && target !== null;

function readPackage(cwd: string, workspace: string): WorkspacePackage | undefined {
  const file = join(cwd, workspace, "package.json");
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
  const declaredName: unknown =
    typeof manifest === "object" && manifest !== null ? Reflect.get(manifest, "name") : undefined;
  const name = typeof declaredName === "string" && declaredName ? declaredName : workspace;
  return {
    name,
    entryPoints: new Set(
      readEntries(manifest, "exports")
        .filter(isEntryPoint)
        .map(([key]) => `${name}${key.slice(1)}`),
    ),
    runtimeDependencies: new Set(
      RUNTIME_DEPENDENCY_KEYS.flatMap((key) =>
        readEntries(manifest, key).map(([dependency]) => dependency),
      ),
    ),
  };
}

function listWorkspaces(cwd: string, root: string): readonly string[] {
  if (root === ".") {
    return ["."];
  }
  return existsSync(join(cwd, root))
    ? readdirSync(join(cwd, root)).map((name) => `${root}/${name}`)
    : [];
}

/** Maps each workspace under `workspaceRoots` (`packages/ui`, or `.`) to its manifest, read once per run. */
export function readWorkspacePackages(
  cwd: string,
  workspaceRoots: readonly string[],
): ReadonlyMap<string, WorkspacePackage> {
  const key = `${cwd}\n${workspaceRoots.join("\n")}`;
  const cached = cache.get(key);
  if (cached !== undefined) {
    return cached;
  }
  const packages = new Map<string, WorkspacePackage>();
  for (const root of workspaceRoots) {
    for (const workspace of listWorkspaces(cwd, root)) {
      const workspacePackage = readPackage(cwd, workspace);
      if (workspacePackage !== undefined) {
        packages.set(workspace, workspacePackage);
      }
    }
  }
  cache.set(key, packages);
  return packages;
}
