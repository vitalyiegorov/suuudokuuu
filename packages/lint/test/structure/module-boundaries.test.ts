import { moduleBoundariesRule } from "../../src/structure/rule/module-boundaries.rule.ts";
import { createRuleTester } from "../@generic/util/create-rule-tester.util.ts";

const options = [{ rootModules: { "apps/web": "portal", "apps/api": "platform" } }];
const at = (path: string, code: string) => ({
  code,
  filename: `/r/${path}`,
  options,
});

createRuleTester().run("module-boundaries", moduleBoundariesRule, {
  valid: [
    at(
      "apps/web/src/@generic/util/format.util.ts",
      "import { a } from '../constant/a.constant.ts';",
    ),
    at("apps/web/src/@generic/util/format.util.ts", "import { join } from 'node:path';"),
    at(
      "apps/web/src/portal/screen/portal.screen.tsx",
      "import { a } from '../../booking/hook/use-a.hook.ts';",
    ),
    at(
      "apps/web/src/portal/screen/portal.screen.tsx",
      "import { a } from '../../@generic/util/a.util.ts';",
    ),
    at(
      "apps/web/src/booking/hook/use-booking.hook.ts",
      "import { a } from '../../@generic/util/a.util.ts';",
    ),
    at(
      "apps/web/src/booking/hook/use-booking.hook.ts",
      "import { a } from '../../session/store/a.store.ts';",
    ),
    at("apps/web/src/booking/hook/use-booking.hook.ts", "import { a } from '../util/a.util.ts';"),
    at("apps/web/test/booking/booking.test.ts", "import { a } from '../../src/portal/a/a.ts';"),
    at("apps/api/src/index.ts", "export { a } from './x.ts';"),
    at(
      "apps/web/next.config.ts",
      "import { locales } from './src/i18n/constant/locales.constant.ts';",
    ),
    at("apps/web/scripts/build.ts", "import { a } from '../src/x/util/a.util.ts';"),
    at("apps/web/scripts/build.ts", "import manifest from '..';"),
    {
      ...at("apps/web/src/app/_layout.tsx", "import { a } from '../portal/screen/a.screen.tsx';"),
      options: [{ ...options[0], entryDirs: ["apps/web/src/app"] }],
    },
    {
      ...at("apps/web/src/app/layout.tsx", "import { a } from '../portal/screen/a.screen.tsx';"),
      options: [{ ...options[0], frameworkDirs: ["apps/web/src/app"] }],
    },
    at("apps/web/metro.config.js", "const app = require('.');"),
    at("apps/web/test/booking/booking.test.ts", "import { a } from '../..';"),
    {
      code: "import { a } from '../..';",
      filename: "/r/test/booking/booking.test.ts",
      options: [{ workspaceRoots: ["."] }],
    },
  ],
  invalid: [
    {
      ...at(
        "apps/web/src/@generic/util/format.util.ts",
        "import { a } from '../../booking/util/a.util.ts';",
      ),
      errors: [{ message: /@generic is a leaf/ }],
    },
    {
      ...at(
        "apps/web/src/@generic/util/format.util.ts",
        "export { a } from '../../portal/layer/a.layer.ts';",
      ),
      errors: [{ message: /@generic is a leaf/ }],
    },
    {
      ...at(
        "apps/web/src/booking/hook/use-booking.hook.ts",
        "import { a } from '../../portal/layer/app.layer.ts';",
      ),
      errors: [{ message: /Only routes and entry files import the root module "portal"/ }],
    },
    {
      ...at(
        "apps/api/src/booking/service/booking.service.ts",
        "export * from '../../platform/layer/platform.layer.ts';",
      ),
      errors: [{ message: /Only routes and entry files import the root module "platform"/ }],
    },
  ],
});

createRuleTester().run("module-boundaries workspaces and private kinds", moduleBoundariesRule, {
  valid: [
    at(
      "apps/web/src/booking/service/booking.service.ts",
      "import { a } from '../repository/booking.repository.ts';",
    ),
    at(
      "apps/web/src/portal/layer/portal.layer.ts",
      "import { a } from '../../booking/repository/booking.repository.ts';",
    ),
    {
      code: "import { a } from '../../session/repository/a.repository.ts';",
      filename: "/r/apps/web/src/booking/service/booking.service.ts",
      options: [{ privateKinds: ["store"] }],
    },
    {
      code: "import { a } from '../../session/store/a.store.ts';",
      filename: "/r/apps/web/src/booking/service/booking.service.ts",
      options: [{ privateKinds: [] }],
    },
    {
      code: "import { a } from '../../session/repository/a.repository.ts';",
      filename: "/r/apps/web/test/booking/booking.test.ts",
    },
  ],
  invalid: [
    {
      ...at(
        "apps/web/src/booking/service/booking.service.ts",
        "import { a } from '../../session/repository/session.repository.ts';",
      ),
      errors: [{ message: /private to its module.*AGENTS\.md, Layout/ }],
    },
    {
      code: "import { a } from '../../session/store/a.store.ts';",
      filename: "/r/apps/web/src/booking/service/booking.service.ts",
      options: [{ privateKinds: ["store"] }],
      errors: [{ message: /private to its module/ }],
    },
    {
      code: "import { a } from '../../session/store/a.store.ts';",
      filename: "/r/apps/web/src/booking/service/booking.service.ts",
      settings: { architecture: { privateKinds: ["store"] } },
      errors: 1,
    },
    {
      ...at(
        "apps/web/src/booking/service/booking.service.ts",
        "import { a } from '../../../../api/src/booking/util/a.util.ts';",
      ),
      errors: [{ message: /import another workspace by its package name/ }],
    },
    {
      ...at(
        "apps/web/src/booking/service/booking.service.ts",
        "import { a } from '../../../../../scripts/helper.ts';",
      ),
      errors: [{ message: /may not leave its workspace/ }],
    },
    {
      ...at(
        "apps/web/src/booking/hook/use-booking.hook.ts",
        "export const load = () => import('../../../../api/src/x/util/x.util.ts');",
      ),
      errors: [{ message: /may not leave its workspace/ }],
    },
    {
      ...at("apps/web/src/index.ts", "export { a } from '../../api/src/booking/util/a.util.ts';"),
      errors: [{ message: /another workspace/ }],
    },
    {
      code: "import { a } from '../../../../../src/x/util/a.util.ts';",
      filename: "/r/tools/lint/src/x/util/b.util.ts",
      options: [{ workspaceRoots: [".", "tools"] }],
      errors: [{ message: /another workspace/ }],
    },
    {
      ...at(
        "apps/api/test/booking/x.test.ts",
        "import { a } from '../../../../packages/lint/src/index.ts';",
      ),
      errors: [{ message: /another workspace/ }],
    },
    {
      ...at("apps/web/next.config.ts", "import { a } from '../api/src/x/util/a.util.ts';"),
      errors: [{ message: /may not leave its workspace/ }],
    },
    {
      ...at("apps/web/scripts/build.ts", "const a = require('../../../scripts/helper.ts');"),
      errors: [{ message: /may not leave its workspace/ }],
    },
  ],
});
