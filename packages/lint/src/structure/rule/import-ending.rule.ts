import { statSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { Rule } from "@oxlint/plugins";
import { importVisitors } from "../util/import-visitors.util.ts";

const RELATIVE = /^\.{1,2}\//;
const TYPESCRIPT = /\.[cm]?tsx?$/;

export const importEndingRule: Rule = {
  meta: {
    type: "problem",
    docs: {
      description:
        "A relative import names the real file with its ending, and `import()` takes a plain string.",
    },
  },
  create(context) {
    // The type check finds a missing `.ts` file, and that file may exist only as a platform variant.
    const namesFile = (source: string): boolean =>
      TYPESCRIPT.test(source) ||
      statSync(resolve(dirname(context.filename), source), { throwIfNoEntry: false })?.isFile() ===
        true;
    return importVisitors((node, source) => {
      const isWrong =
        source === undefined
          ? node.type === "ImportExpression"
          : RELATIVE.test(source) && !namesFile(source);
      if (isWrong) {
        context.report({
          node,
          message: "Name the file with its ending, in a plain string (see AGENTS.md, Layout).",
        });
      }
    });
  },
};
