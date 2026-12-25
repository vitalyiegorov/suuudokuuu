import { dirname, resolve } from "node:path";
import { DEFAULT_WORKSPACE_ROOTS } from "../../@generic/constant/default-workspace-roots.constant.ts";
import { OPTIONS_SCHEMA } from "../../@generic/constant/options-schema.constant.ts";
import type { Context, ESTree, Rule, Visitor } from "@oxlint/plugins";
import { locate } from "../../@generic/util/locate.util.ts";
import { readOption } from "../../@generic/util/read-option.util.ts";
import { resolveOption } from "../../@generic/util/resolve-option.util.ts";
import { isPackageWorkspace } from "../util/is-package-workspace.util.ts";
import { readWorkspacePackages } from "../util/read-workspace-packages.util.ts";

const NO_ROOT_MODULES: Readonly<Record<string, string>> = {};
const DEFAULT_PRIVATE_KINDS: readonly string[] = ["repository"];
const NO_DIRECTIONS: Readonly<Record<string, readonly string[]>> = {};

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
 * Reports a deep import of a workspace package (`@scope/pkg/src/x`), and a bare import that
 * `packageDirections`, when set, does not allow for this workspace.
 */
function packageCheck(
  context: Context,
  roots: readonly string[],
  workspace: string | undefined,
): (node: { range: [number, number] }, source: string) => void {
  const directions =
    readOption(context, "packageDirections").find((value) => isRecordOfStringLists(value)) ??
    NO_DIRECTIONS;
  const checksDirections = Object.keys(directions).length > 0;
  const packages = readWorkspacePackages(context.cwd, roots);
  const workspacePackages = new Set(packages.values());
  // A workspace without a package name is still denied by default; it is named by its folder.
  const importer = workspace === undefined ? undefined : (packages.get(workspace) ?? workspace);
  const allowed = importer === undefined ? undefined : (directions[importer] ?? []);
  return (node, source) => {
    const target = packageName(source);
    if (!workspacePackages.has(target)) {
      return;
    }
    if (checksDirections && allowed && target !== importer && !allowed.includes(target)) {
      const list = allowed.length > 0 ? allowed.map((name) => `"${name}"`).join(", ") : "none";
      context.report({
        node,
        message: `"${importer}" may not import the workspace package "${target}"; it may import ${list} (see AGENTS.md, Workspaces).`,
      });
    } else if (source !== target) {
      context.report({
        node,
        message: `Import "${target}" by its package name only, not "${source}" (see AGENTS.md, Layout).`,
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

export const moduleBoundariesRule: Rule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "@generic imports only @generic. Only the workspace's root module may import every module, and no module imports the root module. A workspace imports other workspaces by package name only, never by a deep or relative path, and only the ones `packageDirections` allows.",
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
    const checkPackage = packageCheck(context, roots, from?.workspace);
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
      } else if (importer !== rootModule && targetModule === rootModule) {
        context.report({
          node,
          message: `Nothing imports the root module "${targetModule}"; it composes the other modules (see AGENTS.md, Layout).`,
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
