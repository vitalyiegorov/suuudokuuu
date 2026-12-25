import { DEFAULT_WORKSPACE_ROOTS } from "../../@generic/constant/default-workspace-roots.constant.ts";
import { FRAMEWORK_EXPORTS } from "../../@generic/constant/framework-exports.constant.ts";
import { OPTIONS_SCHEMA } from "../../@generic/constant/options-schema.constant.ts";
import type { Rule } from "@oxlint/plugins";
import { collectExports } from "../../@generic/util/collect-exports.util.ts";
import { isEntryFile } from "../../@generic/util/is-entry-file.util.ts";
import { isFrameworkFile } from "../../@generic/util/is-framework-file.util.ts";
import { locate } from "../../@generic/util/locate.util.ts";
import { resolveOption } from "../../@generic/util/resolve-option.util.ts";

export const oneExportPerFileRule: Rule = {
  meta: {
    type: "problem",
    docs: { description: "A module exports exactly one entity." },
    schema: OPTIONS_SCHEMA,
  },
  create(context) {
    const roots = resolveOption(context, "workspaceRoots", DEFAULT_WORKSPACE_ROOTS);
    const frameworkDirs = resolveOption(context, "frameworkDirs", []);
    const frameworkExports = resolveOption(context, "frameworkExports", FRAMEWORK_EXPORTS);
    const entryDirs = resolveOption(context, "entryDirs", []);
    const entryFiles = resolveOption(context, "entryFiles", []);
    const location = locate(context.filename, roots, context.cwd);
    if (location === undefined || location.area === "other") {
      return {};
    }
    const isBarrel = location.area === "src" && location.relative.join("/") === "index.ts";
    if (isBarrel || isEntryFile(location, entryDirs, entryFiles)) {
      return {};
    }
    const isFramework = isFrameworkFile(location, frameworkDirs);
    return {
      Program(program) {
        const all = collectExports(program);
        const entities = isFramework
          ? all.filter((entity) => !frameworkExports.includes(entity.name))
          : all.slice(1);
        for (const entity of entities) {
          context.report({
            node: entity.node,
            message: `Export "${entity.name}" is an extra export. Move it to its own file; a file exports one entity (see AGENTS.md, Names).`,
          });
        }
      },
    };
  },
};
