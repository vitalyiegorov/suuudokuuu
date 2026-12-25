import { DEFAULT_WORKSPACE_ROOTS } from "../../@generic/constant/default-workspace-roots.constant.ts";
import { OPTIONS_SCHEMA } from "../../@generic/constant/options-schema.constant.ts";
import type { Rule } from "@oxlint/plugins";
import { locate } from "../../@generic/util/locate.util.ts";
import { resolveOption } from "../../@generic/util/resolve-option.util.ts";
import { readWorkspacePackages } from "../util/read-workspace-packages.util.ts";

export const workspaceNameRule: Rule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "A workspace under apps/ ends in -app, and its package name equals its folder name: apps/landing-app is @scope/landing-app.",
    },
    schema: OPTIONS_SCHEMA,
  },
  create(context) {
    const roots = resolveOption(context, "workspaceRoots", DEFAULT_WORKSPACE_ROOTS);
    const workspace = locate(context.filename, roots, context.cwd)?.workspace ?? "";
    if (!workspace.startsWith("apps/")) {
      return {};
    }
    const folder = workspace.slice("apps/".length);
    const name = readWorkspacePackages(context.cwd, roots).get(workspace)?.name ?? workspace;
    const hasSuffix = folder.endsWith("-app");
    if (hasSuffix && name !== workspace && name.split("/").at(-1) === folder) {
      return {};
    }
    return {
      Program(node) {
        context.report({
          node,
          message: hasSuffix
            ? `The package "${name}" must be named after its folder "${folder}" (see AGENTS.md, Workspaces).`
            : `The workspace "${workspace}" must end in "-app", like "apps/landing-app" (see AGENTS.md, Workspaces).`,
        });
      },
    };
  },
};
