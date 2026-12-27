import { exportMatchesFileNameRule } from "../../naming/rule/export-matches-file-name.rule.ts";
import { fileLayoutRule } from "../../structure/rule/file-layout.rule.ts";
import { hookCallsHookRule } from "../../structure/rule/hook-calls-hook.rule.ts";
import { importEndingRule } from "../../structure/rule/import-ending.rule.ts";
import { moduleBoundariesRule } from "../../structure/rule/module-boundaries.rule.ts";
import { noBarrelRule } from "../../structure/rule/no-barrel.rule.ts";
import { oneExportPerFileRule } from "../../structure/rule/one-export-per-file.rule.ts";
import { workspaceNameRule } from "../../structure/rule/workspace-name.rule.ts";

/** The plugin object. `bun lint` reads it from the default export of `src/index.ts`. */
export const PluginConstant = {
  meta: { name: "architecture" },
  rules: {
    "file-layout": fileLayoutRule,
    "one-export-per-file": oneExportPerFileRule,
    "export-matches-file-name": exportMatchesFileNameRule,
    "no-barrel": noBarrelRule,
    "import-ending": importEndingRule,
    "module-boundaries": moduleBoundariesRule,
    "hook-calls-hook": hookCallsHookRule,
    "workspace-name": workspaceNameRule,
  },
};
