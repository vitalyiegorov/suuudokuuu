import { fileLayoutRule } from "../../src/structure/rule/file-layout.rule.ts";
import { moduleBoundariesRule } from "../../src/structure/rule/module-boundaries.rule.ts";
import { noBarrelRule } from "../../src/structure/rule/no-barrel.rule.ts";
import { createRuleTester } from "../@generic/util/create-rule-tester.util.ts";

const code = "export const value = 1;";
const roots = { workspaceRoots: ["."] };

createRuleTester().run("file-layout in a single-package repository", fileLayoutRule, {
  valid: [
    { code, filename: "/r/src/booking/service/booking.service.ts", options: [roots] },
    { code, filename: "/r/src/@generic/util/to-kebab.util.ts", options: [roots] },
    { code, filename: "/r/test/booking/booking.test.ts", options: [roots] },
    { code, filename: "/r/test/@generic/util/make.util.ts", options: [roots] },
    { code, filename: "/r/vite.config.ts", options: [roots] },
    { code, filename: "/r/vitest.config.ts", options: [roots] },
    { code, filename: "/r/index.ts", options: [{ ...roots, entryFiles: ["index.ts"] }] },
    {
      code,
      filename: "/r/scripts/release.mjs",
      options: [{ ...roots, entryDirs: ["scripts"] }],
    },
    { code, filename: "/r/src/index.ts", options: [{ ...roots, packageWorkspaces: ["."] }] },
    { code, filename: "/elsewhere/src/helpers.ts", options: [roots] },
  ],
  invalid: [
    {
      code,
      filename: "/r/src/helpers.ts",
      options: [roots],
      errors: [{ message: /outside a module/ }],
    },
    {
      code,
      filename: "/r/src/booking/booking.service.ts",
      options: [roots],
      errors: [{ message: /not a kind folder/ }],
    },
    {
      code,
      filename: "/r/test/booking.test.ts",
      options: [roots],
      errors: [{ message: /outside a module|must be test/ }],
    },
    {
      code,
      filename: "/r/scripts/release.mjs",
      options: [roots],
      errors: [{ message: /outside src\/, test\/ and the configured entry/ }],
    },
    {
      code,
      filename: "/r/src/index.ts",
      options: [roots],
      errors: [{ message: /only in package workspaces/ }],
    },
  ],
});

createRuleTester().run("no-barrel in a single-package repository", noBarrelRule, {
  valid: [
    {
      code: "export { A } from './a/schema/a.schema.ts';",
      filename: "/r/src/index.ts",
      options: [{ ...roots, packageWorkspaces: ["."] }],
    },
  ],
  invalid: [
    {
      code: "export { A } from './a.ts';",
      filename: "/r/src/index.ts",
      options: [roots],
      errors: [{ message: /only allowed in a package's src\/index\.ts/ }],
    },
  ],
});

const boundaries = { ...roots, rootModules: { ".": "app" } };
createRuleTester().run("module-boundaries in a single-package repository", moduleBoundariesRule, {
  valid: [
    {
      code: "import { a } from '../../booking/util/a.util.ts';",
      filename: "/r/src/app/layer/app.layer.ts",
      options: [boundaries],
    },
  ],
  invalid: [
    {
      code: "import { a } from '../../app/layer/app.layer.ts';",
      filename: "/r/src/booking/util/a.util.ts",
      options: [boundaries],
      errors: [{ message: /Only routes and entry files import the root module "app"/ }],
    },
    {
      code: "import { a } from '../../booking/util/a.util.ts';",
      filename: "/r/src/@generic/util/b.util.ts",
      options: [boundaries],
      errors: [{ message: /@generic is a leaf/ }],
    },
  ],
});
