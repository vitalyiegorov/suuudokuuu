import { fileLayoutRule } from "../../src/structure/rule/file-layout.rule.ts";
import { createRuleTester } from "../@generic/util/create-rule-tester.util.ts";

const code = "export const value = 1;";

createRuleTester("/home/apps/project").run("file-layout under an apps ancestor", fileLayoutRule, {
  valid: [
    { code, filename: "/home/apps/project/scripts/release.mjs" },
    { code, filename: "/home/apps/project/tests/serve.ts" },
    { code, filename: "/home/apps/project/e2e.config.ts" },
    { code, filename: "/home/apps/project/apps/api/src/booking/service/booking.service.ts" },
  ],
  invalid: [
    {
      code,
      filename: "/home/apps/project/apps/api/lib/helper.ts",
      errors: [{ message: /outside/ }],
    },
  ],
});

createRuleTester("/home/apps/dev/src/r").run("file-layout under a src ancestor", fileLayoutRule, {
  valid: [
    { code, filename: "/home/apps/dev/src/r/scripts/release.mjs" },
    { code, filename: "/home/apps/dev/src/r/packages/core/src/index.ts" },
  ],
  invalid: [],
});

const mixed = [{ workspaceRoots: [".", "tools"] }];
createRuleTester().run("file-layout with root and named workspaces", fileLayoutRule, {
  valid: [
    { code, filename: "/r/tools/lint/src/structure/rule/x.rule.ts", options: mixed },
    { code, filename: "/r/src/booking/service/booking.service.ts", options: mixed },
    { code, filename: "/r/tools/lint/vite.config.ts", options: mixed },
    {
      code,
      filename: "/r/tools/lint/src/index.ts",
      options: [{ workspaceRoots: [".", "tools"], packageWorkspaces: ["tools/lint"] }],
    },
  ],
  invalid: [
    {
      code,
      filename: "/r/tools/lint/src/x.ts",
      options: mixed,
      errors: [{ message: /outside a module/ }],
    },
    {
      code,
      filename: "/r/src/helpers.ts",
      options: mixed,
      errors: [{ message: /outside a module/ }],
    },
  ],
});
