import { dirname, resolve } from "node:path";
import { DEFAULT_WORKSPACE_ROOTS } from "../../@generic/constant/default-workspace-roots.constant.ts";
import { OPTIONS_SCHEMA } from "../../@generic/constant/options-schema.constant.ts";
import type { Context, ESTree, Rule, Visitor } from "@oxlint/plugins";
import { isEntryFile } from "../../@generic/util/is-entry-file.util.ts";
import { isFrameworkFile } from "../../@generic/util/is-framework-file.util.ts";
import { locate } from "../../@generic/util/locate.util.ts";
import type { LocationInterface } from "../../@generic/interface/location.interface.ts";
import { readOption } from "../../@generic/util/read-option.util.ts";
import { resolveOption } from "../../@generic/util/resolve-option.util.ts";
import { isPackageWorkspace } from "../util/is-package-workspace.util.ts";
import { readWorkspacePackages } from "../util/read-workspace-packages.util.ts";

const NO_ROOT_MODULES: Readonly<Record<string, string>> = {};
const DEFAULT_PRIVATE_KINDS: readonly string[] = ["repository"];
const NO_DIRECTIONS: Readonly<Record<string, readonly string[]>> = {};
const TEST_FILE = /\.(test|spec)\.[cm]?[jt]sx?$/;

function isRecordOfStrings(value: unknown): value is Readonly<Record<string, string>> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every((item) => typeof item === "string")
  );
}

function isRecordOfStringLists(
  value: unknown,
): value is Readonly<Record<string, readonly string[]>> {
  return (
    typeof value === "object" &&
    value !== null &&
    !Array.isArray(value) &&
    Object.values(value).every(
      (item) => Array.isArray(item) && item.every((entry) => typeof entry === "string"),
    )
  );
}

/** `@scope/name/sub` → `@scope/name`, `name/sub` → `name`. */
function packageName(specifier: string): string {
  const segments = specifier.split("/");
  return segments.slice(0, specifier.startsWith("@") ? 2 : 1).join("/");
}

/** Computed paths cannot be resolved from syntax alone. */
function literalSource(node: ESTree.Node | undefined): string | undefined {
  if (node?.type === "TemplateLiteral" && node.expressions.length === 0) {
    return node.quasis[0]?.value.cooked ?? undefined;
  }
  return node?.type === "Literal" && typeof node.value === "string" ? node.value : undefined;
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
    readOption(context, "packageDirections").find((value) => isRecordOfStringLists(value)) ??
    NO_DIRECTIONS;
  const checksDirections = Object.keys(directions).length > 0;
  const packages = readWorkspacePackages(context.cwd, roots);
  const packagesByName = new Map([...packages.values()].map((item) => [item.name, item]));
  const own = from === undefined ? undefined : packages.get(from.workspace);
  // A workspace without a package name is still denied by default; it is named by its folder.
  const importer = own?.name ?? from?.workspace;
  const allowed = importer === undefined ? undefined : (directions[importer] ?? []);
  const isShipped = from?.area === "src" && !TEST_FILE.test(from.repoPath);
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

function importVisitors(check: (node: ESTree.Node, source: string | undefined) => void): Visitor {
  return {
    ImportDeclaration(node) {
      check(node, node.source.value);
    },
    ExportNamedDeclaration(node) {
      check(node, node.source?.value);
    },
    ExportAllDeclaration(node) {
      check(node, node.source.value);
    },
    TSImportType(node) {
      check(node, node.source.value);
    },
    TSExternalModuleReference(node) {
      check(node, node.expression.value);
    },
    ImportExpression(node) {
      check(node, literalSource(node.source));
    },
    CallExpression(node) {
      if (node.callee.type === "Identifier" && node.callee.name === "require") {
        check(node, literalSource(node.arguments[0]));
      }
    },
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
    const rootModules =
      readOption(context, "rootModules").find((value) => isRecordOfStrings(value)) ??
      NO_ROOT_MODULES;
    const privateKinds = resolveOption(context, "privateKinds", DEFAULT_PRIVATE_KINDS);
    const packageWorkspaces = resolveOption(context, "packageWorkspaces", null);
    const from = locate(context.filename, roots, context.cwd);
    if (from === undefined && !locate(context.filename, ["."], context.cwd)) {
      return {};
    }
    // Every file of a workspace, entry points and config included, imports other workspaces by
    // package name only; the module rules below apply only inside src/.
    const checkPackage = packageCheck(context, roots, from);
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
      if (from.area !== "src" || from.relative.length < 2 || target.area !== "src") {
        return;
      }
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
    return importVisitors(check);
  },
};
