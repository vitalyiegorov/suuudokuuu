import { DEFAULT_PLATFORMS } from "../../@generic/constant/default-platforms.constant.ts";
import { DEFAULT_WORKSPACE_ROOTS } from "../../@generic/constant/default-workspace-roots.constant.ts";
import { OPTIONS_SCHEMA } from "../../@generic/constant/options-schema.constant.ts";
import type { Rule } from "@oxlint/plugins";
import { collectExports } from "../../@generic/util/collect-exports.util.ts";
import { locate } from "../../@generic/util/locate.util.ts";
import { parseFileName } from "../../@generic/util/parse-file-name.util.ts";
import { resolveOption } from "../../@generic/util/resolve-option.util.ts";

const HOOK_NAME = /^use([A-Z0-9]|$)/;

export const hookCallsHookRule: Rule = {
  meta: {
    type: "problem",
    docs: {
      description: "A *.hook.ts file exports a function that calls at least one hook.",
    },
    schema: OPTIONS_SCHEMA,
  },
  create(context) {
    const roots = resolveOption(context, "workspaceRoots", DEFAULT_WORKSPACE_ROOTS);
    const platforms = resolveOption(context, "platforms", DEFAULT_PLATFORMS);
    const location = locate(context.filename, roots, context.cwd);
    const fileName = location?.relative.at(-1) ?? "";
    const isHookFile =
      location !== undefined &&
      location.area === "src" &&
      parseFileName(fileName, platforms)?.kind === "hook";
    if (!isHookFile) {
      return {};
    }
    const hookCalls: [number, number][] = [];
    return {
      CallExpression(node) {
        const callee = node.callee;
        let name = "";
        if (callee.type === "Identifier") {
          name = callee.name;
        } else if (callee.type === "MemberExpression" && callee.property.type === "Identifier") {
          name = callee.property.name;
        }
        if (HOOK_NAME.test(name)) {
          hookCalls.push(node.range);
        }
      },
      "Program:exit"(program) {
        const functions = new Map<string, [number, number]>();
        for (const statement of program.body) {
          const declaration =
            statement.type === "ExportNamedDeclaration" ? statement.declaration : statement;
          if (declaration === null) {
            continue;
          }
          if (declaration.type === "FunctionDeclaration" && declaration.id !== null) {
            functions.set(declaration.id.name, declaration.range);
          } else if (declaration.type === "VariableDeclaration") {
            for (const declarator of declaration.declarations) {
              const init = declarator.init;
              const isFunction =
                init !== null &&
                (init.type === "ArrowFunctionExpression" || init.type === "FunctionExpression");
              if (isFunction && declarator.id.type === "Identifier") {
                functions.set(declarator.id.name, init.range);
              }
            }
          }
        }
        const exported = collectExports(program).map((entity) => entity.name);
        const ok = exported.some((name) => {
          const range = functions.get(name);
          return (
            range !== undefined &&
            hookCalls.some((call) => call[0] >= range[0] && call[1] <= range[1])
          );
        });
        if (ok) {
          return;
        }
        context.report({
          node: program,
          message:
            "A hook file exports a function that calls a hook (useState, useEffect, another use*). Move non-hook factories to util/ or inline them (see AGENTS.md, UI).",
        });
      },
    };
  },
};
