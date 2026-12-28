import { DEFAULT_WORKSPACE_ROOTS } from "../../@generic/constant/default-workspace-roots.constant.ts";
import { DEFAULT_PLATFORMS } from "../../@generic/constant/default-platforms.constant.ts";
import { OPTIONS_SCHEMA } from "../../@generic/constant/options-schema.constant.ts";
import type { LocationInterface } from "../../@generic/interface/location.interface.ts";
import type { Rule } from "@oxlint/plugins";
import { isEntryFile } from "../../@generic/util/is-entry-file.util.ts";
import { isFrameworkFile } from "../../@generic/util/is-framework-file.util.ts";
import { locate } from "../../@generic/util/locate.util.ts";
import { parseFileName } from "../../@generic/util/parse-file-name.util.ts";
import { resolveOption } from "../../@generic/util/resolve-option.util.ts";
import { isPackageWorkspace } from "../util/is-package-workspace.util.ts";

/** Next.js app router file names, without extension. Override with the `frameworkFiles` option. */
const DEFAULT_FRAMEWORK_FILES: readonly string[] = [
  "page",
  "layout",
  "route",
  "template",
  "default",
  "loading",
  "error",
  "global-error",
  "not-found",
  "global-not-found",
  "forbidden",
  "unauthorized",
  "sitemap",
  "robots",
  "manifest",
  "icon",
  "apple-icon",
  "opengraph-image",
  "twitter-image",
];

/** Default kind folders. Override with the `kinds` option. */
const DEFAULT_KINDS: readonly string[] = [
  "schema",
  "type",
  "interface",
  "enum",
  "error",
  "endpoint",
  "group",
  "api",
  "handler",
  "middleware",
  "service",
  "repository",
  "layer",
  "runtime",
  "migration",
  "provider",
  "constant",
  "util",
  "type-guard",
  "mapper",
  "class",
  "hook",
  "store",
  "context",
  "component",
  "screen",
  "style",
  "rule",
  "port",
  "task",
  "worker",
  "prompt",
  "action",
  "metadata",
];

const ROOT_FILE = /^([a-z0-9.-]+\.config\.(js|ts|mjs|cjs|mts|cts)|([a-z0-9-]+-)?env\.d\.ts)$/;

const KEBAB = "[a-z0-9]+(-[a-z0-9]+)*";
/** Dynamic `[id]`, group `(site)`, parallel `@slot`, private `_folder`, intercepting `(.)x`, `(..)x`, `(...)x`. */
const ROUTE_FOLDER = new RegExp(
  `^(\\[.+\\]|\\(.+\\)|@${KEBAB}|_${KEBAB}|(\\(\\.{1,3}\\))+${KEBAB}|${KEBAB})$`,
);

const isKebab = (value: string): boolean => new RegExp(`^${KEBAB}$`).test(value);
const isModule = (value: string): boolean => value === "@generic" || isKebab(value);

function checkKindFile(
  directory: string,
  fileName: string,
  platforms: readonly string[],
): string | undefined {
  const parsed = parseFileName(fileName, platforms);
  if (parsed === undefined || parsed.kind === undefined) {
    return `"${fileName}" must be named <name>.${directory}.<ext>, optionally with a platform before the extension (${platforms.join(", ")}).`;
  }
  if (parsed.kind !== directory) {
    return `"${fileName}" has kind "${parsed.kind}" but sits in the "${directory}" folder.`;
  }
  if (parsed.extension !== "ts" && parsed.extension !== "tsx") {
    return `"${fileName}" must be TypeScript (.ts or .tsx).`;
  }
  if (directory === "hook" && !parsed.name.startsWith("use-")) {
    return `Hook file "${fileName}" must be named use-<name>.hook.ts.`;
  }
  return undefined;
}

function checkSourceRoot(relative: readonly string[], isPackage: boolean): string | undefined {
  const [module] = relative;
  if (module === "index.ts") {
    return isPackage
      ? undefined
      : "src/index.ts exists only in package workspaces (packageWorkspaces), never in an app.";
  }
  return `"src/${module}" is outside a module. Use src/<module>/<kind>/<name>.<kind>.ts.`;
}

function checkSource(
  relative: readonly string[],
  kinds: readonly string[],
  platforms: readonly string[],
): string | undefined {
  const [module, directory, fileName] = relative;
  if (module === undefined || directory === undefined) {
    return "Unexpected empty path.";
  }
  if (!isModule(module)) {
    return `Module folder "${module}" must be kebab-case or "@generic".`;
  }
  if (!kinds.includes(directory)) {
    return `Folder "${module}/${directory}" is not a kind folder. Kinds: ${kinds.join(", ")}.`;
  }
  if (relative.length !== 3 || fileName === undefined) {
    return `"${relative.join("/")}" has the wrong depth. Kind folders hold files only: <module>/${directory}/<name>.${directory}.ts.`;
  }
  return checkKindFile(directory, fileName, platforms);
}

function checkTest(
  relative: readonly string[],
  kinds: readonly string[],
  platforms: readonly string[],
): string | undefined {
  const [feature, second, third] = relative;
  if (feature === undefined || second === undefined) {
    return `"test/${feature}" is outside a module. Use test/<module>/<name>.test.ts(x).`;
  }
  if (relative.length === 2 && isModule(feature) && /\.test\.tsx?$/.test(second)) {
    return undefined;
  }
  if (feature === "@generic") {
    if (relative.length !== 3 || third === undefined || !kinds.includes(second)) {
      return "test/@generic holds <name>.test.ts(x) and test kit files, <kind>/<name>.<kind>.ts.";
    }
    return checkKindFile(second, third, platforms);
  }
  if (!isKebab(feature)) {
    return `Module folder "${feature}" must be kebab-case or "@generic".`;
  }
  return `"${relative.join("/")}" must be test/<module>/<name>.test.ts(x).`;
}

function checkOutside(location: LocationInterface): string | undefined {
  if (location.relative.length === 1 && ROOT_FILE.test(location.relative[0] ?? "")) {
    return undefined;
  }
  return `"${location.repoPath}" is outside src/, test/ and the configured entry directories.`;
}

/** Files below a framework directory need a framework name inside kebab-case, dynamic or group folders. */
function checkFrameworkFile(
  location: LocationInterface,
  frameworkFiles: readonly string[],
): string | undefined {
  const fileName = location.relative.at(-1) ?? "";
  const folders = location.relative.slice(0, -1);
  const badFolder = folders.find((folder) => !ROUTE_FOLDER.test(folder));
  if (badFolder !== undefined) {
    return `Route folder "${badFolder}" must be kebab-case, [dynamic], (group), @slot, _private or an intercepting (.)folder.`;
  }
  const stem = fileName.replace(/\.[^.]+$/, "");
  if (frameworkFiles.includes(stem)) {
    return undefined;
  }
  return `"${fileName}" is not a framework file name (${frameworkFiles.join(", ")}).`;
}

export const fileLayoutRule: Rule = {
  meta: {
    type: "problem",
    docs: {
      description: "Enforce the module/kind file layout from AGENTS.md.",
    },
    schema: OPTIONS_SCHEMA,
  },
  create(context) {
    const roots = resolveOption(context, "workspaceRoots", DEFAULT_WORKSPACE_ROOTS);
    const frameworkDirs = resolveOption(context, "frameworkDirs", []);
    const frameworkFiles = resolveOption(context, "frameworkFiles", DEFAULT_FRAMEWORK_FILES);
    const entryDirs = resolveOption(context, "entryDirs", []);
    const entryFiles = resolveOption(context, "entryFiles", []);
    const kinds = resolveOption(context, "kinds", DEFAULT_KINDS);
    const platforms = resolveOption(context, "platforms", DEFAULT_PLATFORMS);
    const packageWorkspaces = resolveOption(context, "packageWorkspaces", null);
    const location = locate(context.filename, roots, context.cwd);
    if (location === undefined) {
      return {};
    }
    const message = ((): string | undefined => {
      if (isEntryFile(location, entryDirs, entryFiles)) {
        return undefined;
      }
      if (location.area === "other") {
        return checkOutside(location);
      }
      if (isFrameworkFile(location, frameworkDirs)) {
        return checkFrameworkFile(location, frameworkFiles);
      }
      if (location.area !== "src") {
        return checkTest(location.relative, kinds, platforms);
      }
      if (location.relative.length === 1) {
        return checkSourceRoot(
          location.relative,
          isPackageWorkspace(location.workspace, packageWorkspaces),
        );
      }
      return checkSource(location.relative, kinds, platforms);
    })();
    if (message === undefined) {
      return {};
    }
    return {
      Program(node) {
        context.report({ node, message: `${message} (see AGENTS.md, Layout)` });
      },
    };
  },
};
