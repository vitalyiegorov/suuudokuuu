import { exportMatchesFileNameRule } from "../../src/naming/rule/export-matches-file-name.rule.ts";
import { fileLayoutRule } from "../../src/structure/rule/file-layout.rule.ts";
import { moduleBoundariesRule } from "../../src/structure/rule/module-boundaries.rule.ts";
import { createRuleTester } from "../@generic/util/create-rule-tester.util.ts";

const settings = { architecture: { workspaceRoots: ["."], entryDirs: ["scripts"] } };

createRuleTester().run("workspaceRoots in settings.architecture", exportMatchesFileNameRule, {
  valid: [
    {
      code: "export const BookingSchema = 1;",
      filename: "/r/src/booking/schema/booking.schema.ts",
      settings,
    },
  ],
  invalid: [
    {
      code: "export const Booking = 1;",
      filename: "/r/src/booking/schema/booking.schema.ts",
      settings,
      errors: [{ message: /ends in Schema/ }],
    },
  ],
});

createRuleTester().run("settings.architecture and per-rule options", fileLayoutRule, {
  valid: [
    { code: "export const a = 1;", filename: "/r/scripts/run.ts", settings },
    {
      // per-rule option wins over the shared setting
      code: "export const a = 1;",
      filename: "/r/tools/run.ts",
      settings,
      options: [{ entryDirs: ["tools"] }],
    },
    { code: "export const a = 1;", filename: "/r/src/booking/util/a.util.ts", settings },
  ],
  invalid: [
    {
      code: "export const a = 1;",
      filename: "/r/scripts/run.ts",
      settings,
      options: [{ entryDirs: ["tools"] }],
      errors: [{ message: /outside src\// }],
    },
    {
      code: "export const a = 1;",
      filename: "/r/other/run.ts",
      settings,
      errors: [{ message: /outside src\// }],
    },
  ],
});

createRuleTester().run("rootModules in settings.architecture", moduleBoundariesRule, {
  valid: [
    {
      code: "import { a } from '../../booking/util/a.util.ts';",
      filename: "/r/apps/web/src/portal/screen/portal.screen.tsx",
      settings: { architecture: { rootModules: { "apps/web": "portal" } } },
    },
  ],
  invalid: [
    {
      code: "import { a } from '../../portal/layer/a.layer.ts';",
      filename: "/r/apps/web/src/booking/hook/use-booking.hook.ts",
      settings: { architecture: { rootModules: { "apps/web": "portal" } } },
      errors: [{ message: /root module "portal"/ }],
    },
  ],
});
