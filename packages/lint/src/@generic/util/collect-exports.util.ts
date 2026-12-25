import type { Visitor } from "@oxlint/plugins";

type ProgramNode = Parameters<NonNullable<Visitor["Program"]>>[0];
type Statement = ProgramNode["body"][number];
type Declaration = NonNullable<
  Extract<Statement, { type: "ExportNamedDeclaration" }>["declaration"]
>;
type Declarator = Extract<Declaration, { type: "VariableDeclaration" }>["declarations"][number];
type Pattern = Declarator["id"];
type Element = Extract<Pattern, { type: "ArrayPattern" }>["elements"][number];

interface ExportedEntity {
  /** The name other modules import. `default` for default exports. */
  readonly name: string;
  readonly node: { range: [number, number] };
}

/** Every identifier a destructuring pattern binds. */
function bindingNames(pattern: Pattern | Element): readonly string[] {
  if (pattern === null) {
    return [];
  }
  switch (pattern.type) {
    case "Identifier":
      return [pattern.name];
    case "ObjectPattern":
      return pattern.properties.flatMap((property) =>
        bindingNames(property.type === "RestElement" ? property.argument : property.value),
      );
    case "ArrayPattern":
      return pattern.elements.flatMap((element) => bindingNames(element));
    case "AssignmentPattern":
      return bindingNames(pattern.left);
    case "RestElement":
      return bindingNames(pattern.argument);
    default:
      return [];
  }
}

/** Lists the entities a module exports. A type and a value of the same name count once. `export *` is left to no-barrel. */
export function collectExports(program: ProgramNode): readonly ExportedEntity[] {
  const found = new Map<string, ExportedEntity>();
  const add = (name: string, node: ExportedEntity["node"]): void => {
    if (!found.has(name)) {
      found.set(name, { name, node });
    }
  };
  for (const statement of program.body) {
    if (statement.type === "ExportDefaultDeclaration") {
      add("default", statement);
    }
    if (statement.type !== "ExportNamedDeclaration") {
      continue;
    }
    for (const specifier of statement.specifiers) {
      const exported = specifier.exported;
      add(exported.type === "Identifier" ? exported.name : exported.value, specifier);
    }
    const declaration = statement.declaration;
    if (declaration === null) {
      continue;
    }
    if (declaration.type === "VariableDeclaration") {
      for (const declarator of declaration.declarations) {
        for (const name of bindingNames(declarator.id)) {
          add(name, declarator);
        }
      }
    } else if (
      "id" in declaration &&
      declaration.id !== null &&
      declaration.id.type === "Identifier"
    ) {
      add(declaration.id.name, declaration);
    } else {
      add("<anonymous>", declaration);
    }
  }
  return [...found.values()];
}
