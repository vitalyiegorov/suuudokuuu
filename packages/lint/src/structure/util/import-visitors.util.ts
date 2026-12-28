import type { ESTree, Visitor } from "@oxlint/plugins";

/** Computed paths cannot be resolved from syntax alone. */
function literalSource(node: ESTree.Node | undefined): string | undefined {
  if (node?.type === "TemplateLiteral" && node.expressions.length === 0) {
    return node.quasis[0]?.value.cooked ?? undefined;
  }
  return node?.type === "Literal" && typeof node.value === "string" ? node.value : undefined;
}

/** The path a worker loads: `new Worker("./x.ts")` or `new Worker(new URL("./x.ts", import.meta.url))`. */
function workerSource(node: ESTree.Node | undefined): string | undefined {
  const isUrl =
    node?.type === "NewExpression" &&
    node.callee.type === "Identifier" &&
    node.callee.name === "URL";
  return literalSource(isUrl ? node.arguments[0] : node);
}

/** Visits every form that loads another file and passes its path, `undefined` when it is computed. */
export function importVisitors(check: (node: ESTree.Node, source: string | undefined) => void): Visitor {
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
    NewExpression(node) {
      if (node.callee.type === "Identifier" && /^(Shared)?Worker$/.test(node.callee.name)) {
        check(node, workerSource(node.arguments[0]));
      }
    },
  };
}
