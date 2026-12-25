import { DEFAULT_WORKSPACE_ROOTS } from "../../@generic/constant/default-workspace-roots.constant.ts";
import { OPTIONS_SCHEMA } from "../../@generic/constant/options-schema.constant.ts";
import type { Rule } from "@oxlint/plugins";
import { isEntryFile } from "../../@generic/util/is-entry-file.util.ts";
import { locate } from "../../@generic/util/locate.util.ts";
import { resolveOption } from "../../@generic/util/resolve-option.util.ts";
import { isPackageWorkspace } from "../util/is-package-workspace.util.ts";

export const noBarrelRule: Rule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "Only a package's src/index.ts and its entryFiles may re-export, never with export *, and they hold nothing else.",
    },
    schema: OPTIONS_SCHEMA,
  },
  create(context) {
    const roots = resolveOption(context, "workspaceRoots", DEFAULT_WORKSPACE_ROOTS);
    const packageWorkspaces = resolveOption(context, "packageWorkspaces", null);
    const location = locate(context.filename, roots, context.cwd);
    const isEntry =
      location !== undefined &&
      location.area === "src" &&
      isPackageWorkspace(location.workspace, packageWorkspaces) &&
      (location.relative.join("/") === "index.ts" ||
        isEntryFile(location, [], resolveOption(context, "entryFiles", [])));
    return {
      ExportAllDeclaration(node) {
        context.report({
          node,
          message:
            "`export *` is banned. List explicit exports in src/index.ts (see AGENTS.md, TypeScript).",
        });
      },
      ExportNamedDeclaration(node) {
        if (node.source === null || isEntry || location === undefined) {
          return;
        }
        if (location.area === "other") {
          return;
        }
        context.report({
          node,
          message:
            "Re-exports are only allowed in a package's src/index.ts or its entryFiles (see AGENTS.md, TypeScript).",
        });
      },
      Program(program) {
        if (!isEntry) {
          return;
        }
        for (const statement of program.body) {
          if (statement.type === "ExportNamedDeclaration" && statement.source !== null) {
            continue;
          }
          if (statement.type === "ExportAllDeclaration") {
            continue;
          }
          context.report({
            node: statement,
            message:
              'A package entry file holds only `export { X } from "..."` statements (see AGENTS.md, TypeScript).',
          });
        }
      },
    };
  },
};
