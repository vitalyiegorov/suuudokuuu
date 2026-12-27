import { dirname, resolve } from "node:path";
import { DEFAULT_WORKSPACE_ROOTS } from "../../@generic/constant/default-workspace-roots.constant.ts";
import { OPTIONS_SCHEMA } from "../../@generic/constant/options-schema.constant.ts";
import type { Context, Rule } from "@oxlint/plugins";
import { isEntryFile } from "../../@generic/util/is-entry-file.util.ts";
import { isFrameworkFile } from "../../@generic/util/is-framework-file.util.ts";
import { locate } from "../../@generic/util/locate.util.ts";
import type { LocationInterface } from "../../@generic/interface/location.interface.ts";
import { readOption } from "../../@generic/util/read-option.util.ts";
import { resolveOption } from "../../@generic/util/resolve-option.util.ts";
import { importVisitors } from "../util/import-visitors.util.ts";
import { isPackageWorkspace } from "../util/is-package-workspace.util.ts";
import { readWorkspacePackages } from "../util/read-workspace-packages.util.ts";

const NO_ROOT_MODULES: Readonly<Record<string, string>> = {};
const DEFAULT_PRIVATE_KINDS: readonly string[] = ["repository"];
type Direction =
  | readonly string[]
  | { readonly src?: readonly string[]; readonly test?: readonly string[] };
const NO_DIRECTIONS: Readonly<Record<string, Direction>> = {};
const TEST_FILE = /\.(test|spec)\.[cm]?[jt]sx?$/;
const TOOLING_FOLDER = /^(scripts?|tests?)$/;
const CONFIG_FILE = /\.config\.[cm]?[jt]s$/;

function isRecordOfStrings(value: unknown): value is Readonly<Record<string, string>> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((item) => typeof item === "string")
  );
}

function isStringList(value: unknown): value is readonly string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function isDirection(value: unknown): value is Direction {
  if (Array.isArray(value)) {
    return isStringList(value);
  }
  return (
    typeof value === "object" &&
    value !== null &&
    Object.entries(value).every(
      ([key, list]) => (key === "src" || key === "test") && isStringList(list),
    )
  );
}

function isDirections(value: unknown): value is Readonly<Record<string, Direction>> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((item) => isDirection(item))
  );
}

function isTestOrScript({ area, relative, repoPath }: LocationInterface): boolean {
  const [folder = ""] = relative;
  return (
    area === "test" ||
    TEST_FILE.test(repoPath) ||
    (area === "other" && TOOLING_FOLDER.test(folder))
  );
}

/** Tests, scripts and root config files never ship; every other file outside `src/` may be an entry point. */
function isTooling(file: LocationInterface): boolean {
  const { area, relative } = file;
  const [name = ""] = relative;
  return (
    isTestOrScript(file) || (area === "other" && relative.length === 1 && CONFIG_FILE.test(name))
  );
}

/** A single list covers every file; `test` adds to `src` for tests, scripts and config files. */
function allowedPackages(direction: Direction, from: LocationInterface): readonly string[] {
  if (isStringList(direction)) {
    return direction;
  }
  const { src = [], test = [] } = direction;
  return isTooling(from) ? [...src, ...test] : src;
}

/** `@scope/name/sub` → `@scope/name`, `name/sub` → `name`. */
function packageName(specifier: string): string {
  const segments = specifier.split("/");
  return segments.slice(0, specifier.startsWith("@") ? 2 : 1).join("/");
}

/**
 * Reports an import of a workspace package that `packageDirections`, when set, does not allow, that
 * shipped code uses without a runtime dependency on it, or that names a subpath its `exports` does not
 * declare (`@scope/pkg/src/x`).
 */
function packageCheck(
  context: Context,
  roots: readonly string[],
  from: LocationInterface | undefined,
): (node: { range: [number, number] }, source: string) => void {
  const directions =
    readOption(context, "packageDirections").find((value) => value !== undefined) ?? NO_DIRECTIONS;
  if (!isDirections(directions)) {
    throw new Error(
      "packageDirections maps a package name to a list of package names or to { src, test } lists.",
    );
  }
  const checksDirections = Object.keys(directions).length > 0;
  const packages = readWorkspacePackages(context.cwd, roots);
  const packagesByName = new Map([...packages.values()].map((item) => [item.name, item]));
  const own = from === undefined ? undefined : packages.get(from.workspace);
  // A workspace without a package name is still denied by default; it is named by its folder.
  const importer = own?.name ?? from?.workspace;
  const isShipped = from?.area === "src" && !TEST_FILE.test(from.repoPath);
  const allowed =
    importer === undefined || from === undefined
      ? undefined
      : allowedPackages(directions[importer] ?? [], from);
  return (node, source) => {
    const target = packagesByName.get(packageName(source));
    if (target === undefined) {
      return;
    }
    const { entryPoints, name } = target;
    if (checksDirections && allowed && name !== importer && !allowed.includes(name)) {
      const list = allowed.length > 0 ? allowed.map((item) => `"${item}"`).join(", ") : "none";
      context.report({
        node,
        message: `"${importer}" may not import the workspace package "${name}"; it may import ${list} (see AGENTS.md, Workspaces).`,
      });
    } else if (isShipped && own && name !== importer && !own.runtimeDependencies.has(name)) {
      context.report({
        node,
        message: `"${importer}" imports "${name}" in src/ without a runtime dependency on it; add it to "dependencies" or "peerDependencies", or move the import to test/ (see AGENTS.md, Workspaces).`,
      });
    } else if (source !== name && !entryPoints.has(source)) {
      context.report({
        node,
        message: `Import "${name}" by its package name or an entry point its "exports" declares, not "${source}" (see AGENTS.md, Layout).`,
      });
    }
  };
}

/** Routes and entry files start the app, so they may import its root module. */
function startsApp(context: Context, from: LocationInterface): boolean {
  return (
    isFrameworkFile(from, resolveOption(context, "frameworkDirs", [])) ||
    isEntryFile(
      from,
      resolveOption(context, "entryDirs", []),
      resolveOption(context, "entryFiles", []),
    )
  );
}

/** Reports an import that breaks the direction between the modules of one workspace. */
function moduleCheck(
  context: Context,
): (
  node: { range: [number, number] },
  from: LocationInterface,
  target: LocationInterface,
) => void {
  const rootModules =
    readOption(context, "rootModules").find((value) => isRecordOfStrings(value)) ??
    NO_ROOT_MODULES;
  const privateKinds = resolveOption(context, "privateKinds", DEFAULT_PRIVATE_KINDS);
  return (node, from, target) => {
    const importer = from.relative[0];
    const rootModule = rootModules[from.workspace];
    const [targetModule, kind = ""] = target.relative;
    if (targetModule === undefined || target.relative.length < 2) {
      return;
    }
    if (importer === "@generic" && targetModule !== "@generic") {
      context.report({
        node,
        message: `@generic is a leaf: it may import only @generic, not "${targetModule}" (see AGENTS.md, Layout).`,
      });
    } else if (
      importer !== rootModule &&
      targetModule === rootModule &&
      !startsApp(context, from)
    ) {
      context.report({
        node,
        message: `Only routes and entry files import the root module "${targetModule}"; it composes the other modules (see AGENTS.md, Layout).`,
      });
    } else if (
      importer !== rootModule &&
      targetModule !== importer &&
      privateKinds.includes(kind)
    ) {
      context.report({
        node,
        message: `A ${kind} is private to its module: "${importer}" may not import "${targetModule}/${kind}". Go through the module's service instead (see AGENTS.md, Layout).`,
      });
    }
  };
}

export const moduleBoundariesRule: Rule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "@generic imports only @generic. Only the workspace's root module may import every module, and only routes and entry files import the root module. A workspace imports other workspaces by package name or a declared entry point, never by a deep or relative path, only the ones `packageDirections` allows, and in src/ only its runtime dependencies.",
    },
    schema: OPTIONS_SCHEMA,
  },
  create(context) {
    const roots = resolveOption(context, "workspaceRoots", DEFAULT_WORKSPACE_ROOTS);
    const packageWorkspaces = resolveOption(context, "packageWorkspaces", null);
    const from = locate(context.filename, roots, context.cwd);
    if (from === undefined && !locate(context.filename, ["."], context.cwd)) {
      return {};
    }
    // Every file of a workspace, entry points and config included, imports other workspaces by
    // package name only; the module rules below apply only inside src/.
    const checkPackage = packageCheck(context, roots, from);
    const checkModule = moduleCheck(context);
    const check = (node: { range: [number, number] }, source: string | undefined): void => {
      if (source === undefined) {
        return;
      }
      if (!source.startsWith(".")) {
        checkPackage(node, source);
        return;
      }
      const path = resolve(dirname(context.filename), source);
      const target = locate(path, roots, context.cwd);
      if (from === undefined) {
        if (target && isPackageWorkspace(target.workspace, packageWorkspaces)) {
          context.report({
            node,
            message: "Import a library by its package name (see AGENTS.md, Layout).",
          });
        }
        return;
      }
      // The workspace folder itself (`require('.')` in a config file) is inside the workspace.
      if (path === resolve(context.cwd, from.workspace)) {
        return;
      }
      if (target === undefined || target.workspace !== from.workspace) {
        context.report({
          node,
          message: `A relative import may not leave its workspace; import another workspace by its package name (see AGENTS.md, Layout).`,
        });
        return;
      }
      if (!isTooling(from) && isTestOrScript(target)) {
        context.report({
          node,
          message:
            "Shipped code may not import a test or a script; move the shared part to src/ (see AGENTS.md, Layout).",
        });
        return;
      }
      if (from.area !== "src" || from.relative.length < 2 || target.area !== "src") {
        return;
      }
      checkModule(node, from, target);
    };
    return importVisitors(check);
  },
};
