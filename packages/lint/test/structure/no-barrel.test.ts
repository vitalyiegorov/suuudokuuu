import { noBarrelRule } from "../../src/structure/rule/no-barrel.rule.ts";
import { createRuleTester } from "../@generic/util/create-rule-tester.util.ts";

createRuleTester().run("no-barrel", noBarrelRule, {
  valid: [
    {
      code: "export { A } from './a/hook/use-a.hook.ts';\nexport { B } from './a/hook/use-b.hook.ts';",
      filename: "/r/packages/core/src/react.ts",
      options: [{ entryFiles: ["packages/core/src/react.ts"] }],
    },
    {
      code: "export { A } from './a/schema/a.schema.ts';",
      filename: "/r/packages/core/src/index.ts",
    },
    {
      code: "export const A = 1;",
      filename: "/r/apps/api/src/a/service/a.service.ts",
    },
    {
      code: "import { A } from './a.ts';\nexport { A };",
      filename: "/r/apps/api/src/a/service/a.service.ts",
    },
  ],
  invalid: [
    {
      code: "export { A } from './a/hook/use-a.hook.ts';\nexport const B = 1;",
      filename: "/r/packages/core/src/react.ts",
      options: [{ entryFiles: ["packages/core/src/react.ts"] }],
      errors: [{ message: /holds only/ }],
    },
    {
      code: "export { A } from './a/hook/use-a.hook.ts';",
      filename: "/r/packages/core/src/react.ts",
      errors: [{ message: /or its entryFiles/ }],
    },
    {
      code: "export { A } from './a.ts';",
      filename: "/r/apps/web/src/main.tsx",
      options: [{ entryFiles: ["apps/web/src/main.tsx"] }],
      errors: [{ message: /or its entryFiles/ }],
    },
    {
      code: "export { A } from './a.ts';\nexport const B = 1;",
      filename: "/r/packages/core/src/index.ts",
      errors: [{ message: /holds only/ }],
    },
    {
      code: "import { A } from './a.ts';\nexport default A;",
      filename: "/r/packages/core/src/index.ts",
      errors: 2,
    },
    {
      code: "export { A } from './a.ts';",
      filename: "/r/apps/api/src/index.ts",
      errors: [{ message: /only allowed in a package's src\/index\.ts/ }],
    },
    {
      code: "export * from './a.ts';",
      filename: "/r/packages/core/src/index.ts",
      errors: [{ message: /export \*/ }],
    },
    {
      code: "export * as a from './a.ts';",
      filename: "/r/scripts/x.ts",
      errors: [{ message: /export \*/ }],
    },
    {
      code: "export { A } from './a.ts';",
      filename: "/r/apps/api/src/a/service/a.service.ts",
      errors: [{ message: /only allowed in a package's src\/index\.ts/ }],
    },
    {
      code: "export { A } from './a.ts';",
      filename: "/r/apps/api/test/a/a.test.ts",
      errors: 1,
    },
  ],
});
