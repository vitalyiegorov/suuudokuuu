import { afterAll } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { moduleBoundariesRule } from "../../src/structure/rule/module-boundaries.rule.ts";
import { createRuleTester } from "../@generic/util/create-rule-tester.util.ts";

const cwd = mkdtempSync(join(tmpdir(), "package-directions-"));
afterAll(() => {
  rmSync(cwd, { recursive: true, force: true });
});
for (const [workspace, name] of [
  ["apps/app", "@x/app"],
  ["libs/core", "@x/core"],
  ["packages/ui", "@x/ui"],
  ["packages/components", "@x/components"],
  ["packages/contracts", "@x/contracts"],
  ["packages/fresh", "@x/fresh"],
  ["packages/theme", "@x/design-system"],
] as const) {
  mkdirSync(join(cwd, workspace), { recursive: true });
  writeFileSync(join(cwd, workspace, "package.json"), JSON.stringify({ name }));
}
mkdirSync(join(cwd, "packages/notes"));
writeFileSync(join(cwd, "packages/helper.ts"), "export const helper = 1;");

const settings = {
  architecture: {
    packageDirections: {
      "@x/app": ["@x/ui", "@x/components", "@x/contracts"],
      "@x/components": ["@x/ui", "@x/contracts"],
      "@x/ui": [],
      "@x/design-system": ["@x/ui"],
    },
  },
};
const at = (workspace: string, code: string) => ({
  code,
  filename: join(cwd, workspace, "src/booking/component/booking-card.component.tsx"),
  settings,
});

const rootScript = {
  filename: join(cwd, "scripts/build.ts"),
  settings: {
    architecture: { workspaceRoots: ["apps", "libs"], packageWorkspaces: ["libs/core"] },
  },
};
createRuleTester(cwd).run("module-boundaries custom library roots", moduleBoundariesRule, {
  valid: [
    { ...rootScript, code: "import { run } from '@x/core';" },
    { ...rootScript, code: "import { start } from '../apps/app/src/start.ts';" },
    { ...rootScript, code: "const app = require('../apps/app');" },
  ],
  invalid: [
    {
      ...rootScript,
      code: "import { run } from '../libs/core/src/index.ts';",
      errors: [{ message: /by its package name/ }],
    },
    {
      ...rootScript,
      code: "const core = require('../libs/core');",
      errors: [{ message: /by its package name/ }],
    },
  ],
});

createRuleTester(cwd).run("module-boundaries package directions", moduleBoundariesRule, {
  valid: [
    {
      code: "import { Button } from '@x/ui/src/button';",
      filename: join(cwd + "-other", "tests/serve.ts"),
      settings,
    },
    {
      code: "import { createApp } from '../apps/app/src/portal/runtime/create-app.runtime.ts';",
      filename: join(cwd, "tests/serve.ts"),
      settings,
    },
    {
      code: "import { helper } from '../packages/helper.ts';",
      filename: join(cwd, "scripts/build.ts"),
      settings,
    },
    at("packages/components", "type Booking = import('@x/contracts').Booking;"),
    at("packages/components", "const load = () => import(`@x/ui`);"),
    at("packages/components", "const load = (name: string) => import(`@x/app${name}`);"),
    at("packages/components", "import { Button } from '@x/ui';"),
    at("packages/components", "import type { Booking } from '@x/contracts';"),
    at("packages/components", "import { View } from 'react-native';"),
    at("packages/components", "import { a } from '@other/ui';"),
    at("packages/ui", "import { a } from '../util/a.util.ts';"),
    at("apps/app", "import { BookingCard } from '@x/components';"),
    at("packages/ui", "import { a } from '@x/ui';"),
    at("packages/theme", "import { a } from '@x/ui';"),
    {
      code: "const { a } = require('@x/ui');",
      filename: join(cwd, "apps/app/metro.config.js"),
      settings,
    },
    {
      code: "import { a } from '@x/app';",
      filename: join(cwd, "packages/ui/src/booking/component/booking-card.component.tsx"),
    },
    {
      code: "import { a } from '@x/ui';",
      filename: join(cwd, "scripts/build.ts"),
      settings,
    },
  ],
  invalid: [
    {
      code: "const ui = require('../packages/ui');",
      filename: join(cwd, "scripts/build.ts"),
      settings,
      errors: [{ message: /by its package name/ }],
    },
    {
      code: "import { Button } from '../packages/ui/src/button.ts';",
      filename: join(cwd, "tests/serve.ts"),
      settings,
      errors: [{ message: /by its package name/ }],
    },
    {
      code: "type Booking = import('@x/contracts/src/booking').Booking;",
      filename: join(cwd, "tests/booking.ts"),
      settings,
      errors: [{ message: /by its package name only/ }],
    },
    {
      ...at("packages/ui", "type Profile = import('@x/app').Profile;"),
      errors: [{ message: /may not import the workspace package/ }],
    },
    {
      ...at("apps/app", "type Booking = import('@x/contracts/src/booking').Booking;"),
      errors: [{ message: /by its package name only/ }],
    },
    {
      ...at("packages/ui", "import App = require('@x/app');"),
      errors: [{ message: /may not import the workspace package/ }],
    },
    {
      ...at("packages/ui", "const load = () => import(`@x/app`);"),
      errors: [{ message: /may not import the workspace package/ }],
    },
    {
      ...at("packages/ui", "const app = require(`@x/app`);"),
      errors: [{ message: /may not import the workspace package/ }],
    },
    {
      ...at("packages/ui", "import { a } from '@x/components';"),
      errors: [
        {
          message:
            /"@x\/ui" may not import the workspace package "@x\/components"; it may import none/,
        },
      ],
    },
    {
      ...at("packages/components", "import { a } from '@x/app/src/portal/a.ts';"),
      errors: [
        {
          message:
            /may not import the workspace package "@x\/app"; it may import "@x\/ui", "@x\/contracts"/,
        },
      ],
    },
    {
      ...at("packages/components", "export { a } from '@x/fresh';"),
      errors: [{ message: /"@x\/fresh"/ }],
    },
    {
      ...at("packages/fresh", "import { a } from '@x/contracts';"),
      errors: [{ message: /"@x\/fresh" may not import .* it may import none/ }],
    },
    {
      ...at("apps/app", "const load = () => import('@x/fresh');"),
      errors: 1,
    },
    {
      code: "import { a } from '@x/app';",
      filename: join(cwd, "packages/ui/src/booking/component/booking-card.component.tsx"),
      options: [{ packageDirections: { "@x/ui": [] } }],
      errors: 1,
    },
    {
      ...at("packages/theme", "import { a } from '@x/components';"),
      errors: [{ message: /"@x\/design-system" may not import .* it may import "@x\/ui"/ }],
    },
    {
      code: "const { a } = require('@x/app');",
      filename: join(cwd, "packages/ui/metro.config.js"),
      settings,
      errors: [{ message: /"@x\/ui" may not import the workspace package "@x\/app"/ }],
    },
    {
      ...at("packages/notes", "import { a } from '@x/ui';"),
      errors: [{ message: /"packages\/notes" may not import .* it may import none/ }],
    },
    {
      ...at(
        "packages/components",
        "import { Button } from '@x/ui/src/button/component/button.component.tsx';",
      ),
      errors: [{ message: /Import "@x\/ui" by its package name only/ }],
    },
  ],
});

createRuleTester(cwd).run("module-boundaries deep imports", moduleBoundariesRule, {
  valid: [
    {
      code: "import { Button } from '@x/ui';",
      filename: join(cwd, "packages/components/src/booking/component/booking-card.component.tsx"),
    },
    {
      code: "import { a } from '@other/ui/src/a.ts';",
      filename: join(cwd, "packages/components/src/booking/component/booking-card.component.tsx"),
    },
  ],
  invalid: [
    {
      code: "import { Button } from '@x/ui/src';",
      filename: join(cwd, "packages/components/src/booking/component/booking-card.component.tsx"),
      errors: [{ message: /Import "@x\/ui" by its package name only, not "@x\/ui\/src"/ }],
    },
    {
      code: "const { a } = require('@x/contracts/src/booking/schema/booking.schema.ts');",
      filename: join(cwd, "apps/app/metro.config.js"),
      errors: [{ message: /by its package name only/ }],
    },
  ],
});
