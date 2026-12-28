import { afterAll, expect, it } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { moduleBoundariesRule } from "../../src/structure/rule/module-boundaries.rule.ts";
import { lintCases } from "../@generic/util/lint-cases.util.ts";
import { createRuleTester } from "../@generic/util/create-rule-tester.util.ts";

const cwd = mkdtempSync(join(tmpdir(), "package-directions-"));
afterAll(() => {
  rmSync(cwd, { recursive: true, force: true });
});
for (const [workspace, manifest] of [
  [
    "apps/app",
    {
      name: "@x/app",
      dependencies: { "@x/ui": "workspace:*", "@x/components": "workspace:*" },
      peerDependencies: { "@x/contracts": "workspace:*" },
      devDependencies: { "@x/fresh": "workspace:*" },
    },
  ],
  ["libs/core", { name: "@x/core" }],
  [
    "packages/ui",
    {
      name: "@x/ui",
      exports: {
        ".": "./src/index.ts",
        "./styles.css": "./src/theme/style/theme.style.css",
        "./react": { types: "./src/react.ts", default: "./src/react.ts" },
        "./icons/*": "./src/icon/component/*.tsx",
        "./internal": null,
        "./src/theme": "./src/theme/index.ts",
      },
      dependencies: { "@x/app": "workspace:*" },
    },
  ],
  [
    "packages/components",
    {
      name: "@x/components",
      dependencies: { "@x/ui": "workspace:*", "@x/contracts": "workspace:*" },
    },
  ],
  ["packages/contracts", { name: "@x/contracts" }],
  ["packages/fresh", { name: "@x/fresh" }],
  ["packages/theme", { name: "@x/design-system", dependencies: { "@x/ui": "workspace:*" } }],
  ["packages/unnamed", { devDependencies: { "@x/fresh": "workspace:*" } }],
] as const) {
  mkdirSync(join(cwd, workspace), { recursive: true });
  writeFileSync(join(cwd, workspace, "package.json"), JSON.stringify(manifest));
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
    architecture: {
      workspaceRoots: ["apps", "libs"],
      packageWorkspaces: ["libs/core"],
    },
  },
};
createRuleTester(cwd).run("module-boundaries custom library roots", moduleBoundariesRule, {
  valid: [
    { ...rootScript, code: "import { run } from '@x/core';" },
    {
      ...rootScript,
      code: "import { start } from '../apps/app/src/start.ts';",
    },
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
    {
      code: "import { start } from '../../../apps/app/src/start.ts';",
      filename: join(cwd, "tests/web-tests/specs/home.spec.ts"),
      settings: { architecture: { workspaceRoots: ["apps", "packages", "tests"] } },
      errors: [{ message: /may not leave its workspace/ }],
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
      errors: [{ message: /by its package name or an entry point/ }],
    },
    {
      ...at("packages/ui", "type Profile = import('@x/app').Profile;"),
      errors: [{ message: /may not import the workspace package/ }],
    },
    {
      ...at("apps/app", "type Booking = import('@x/contracts/src/booking').Booking;"),
      errors: [{ message: /by its package name or an entry point/ }],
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
      errors: [
        {
          message: /"@x\/design-system" may not import .* it may import "@x\/ui"/,
        },
      ],
    },
    {
      code: "const { a } = require('@x/app');",
      filename: join(cwd, "packages/ui/metro.config.js"),
      settings,
      errors: [
        {
          message: /"@x\/ui" may not import the workspace package "@x\/app"/,
        },
      ],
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
      errors: [{ message: /Import "@x\/ui" by its package name or an entry point/ }],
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
      errors: [
        {
          message: /Import "@x\/ui" by its package name or .*, not "@x\/ui\/src"/,
        },
      ],
    },
    {
      code: "const { a } = require('@x/contracts/src/booking/schema/booking.schema.ts');",
      filename: join(cwd, "apps/app/metro.config.js"),
      errors: [{ message: /by its package name or an entry point/ }],
    },
  ],
});

const inComponents = (code: string) => ({
  code,
  filename: join(cwd, "packages/components/src/booking/component/booking-card.component.tsx"),
});
createRuleTester(cwd).run("module-boundaries declared entry points", moduleBoundariesRule, {
  valid: [
    inComponents("import '@x/ui/styles.css';"),
    inComponents("import { useButton } from '@x/ui/react';"),
    {
      code: "import '@x/ui/styles.css';",
      filename: join(cwd, "tests/web-tests/specs/home.spec.ts"),
    },
  ],
  invalid: [
    {
      ...inComponents("import '@x/ui/icons/play';"),
      errors: [{ message: /"@x\/ui\/icons\/play"/ }],
    },
    {
      ...inComponents("import '@x/ui/internal';"),
      errors: [{ message: /"@x\/ui\/internal"/ }],
    },
    {
      ...inComponents("import '@x/ui/src/theme';"),
      errors: [{ message: /"@x\/ui\/src\/theme"/ }],
    },
    {
      ...inComponents("import '@x/ui/reactive';"),
      errors: [{ message: /"@x\/ui\/reactive"/ }],
    },
  ],
});

const inApp = (path: string, code: string) => ({
  code,
  filename: join(cwd, "apps/app", path),
});
const usesFresh = "import { fake } from '@x/fresh';";
createRuleTester(cwd).run("module-boundaries runtime dependencies", moduleBoundariesRule, {
  valid: [
    inApp("src/booking/util/a.util.ts", "import type { Booking } from '@x/contracts';"),
    inApp("src/booking/util/a.util.ts", "import { self } from '@x/app';"),
    inApp("src/booking/util/a.test.ts", usesFresh),
    inApp("test/booking/a.test.ts", usesFresh),
    inApp("scripts/seed.ts", usesFresh),
    inApp("scripts/seed.ts", "import { fake } from '../test/@generic/util/fake.util.ts';"),
    inApp("src/booking/util/a.util.ts", "import config from '../../../lingui.config.ts';"),
    inApp("metro.config.js", "const { fake } = require('@x/fresh');"),
  ],
  invalid: [
    {
      ...inApp(
        "src/booking/util/a.util.ts",
        "import { fake } from '../../../test/@generic/util/fake.util.ts'; import { seed } from '../../../scripts/seed.ts'; new Worker(new URL('../../../scripts/pool.ts', import.meta.url));",
      ),
      errors: [
        { message: /may not import a test or a script/ },
        { message: /may not import a test or a script/ },
        { message: /may not import a test or a script/ },
      ],
    },
    {
      ...inApp("index.js", "require('./scripts');"),
      errors: [{ message: /may not import a test or a script/ }],
    },
    {
      ...inApp("src/booking/util/a.util.ts", usesFresh),
      errors: [
        {
          message: /"@x\/app" imports "@x\/fresh" in src\/ without a runtime dependency/,
        },
      ],
    },
    {
      ...inApp("src/booking/util/a.util.ts", "import type { Fake } from '@x/fresh';"),
      errors: [{ message: /without a runtime dependency/ }],
    },
    {
      code: usesFresh,
      filename: join(cwd, "packages/unnamed/src/booking/util/a.util.ts"),
      errors: [{ message: /"packages\/unnamed" imports "@x\/fresh" in src\/ without/ }],
    },
  ],
});

const perArea = {
  architecture: {
    packageDirections: {
      "@x/app": { src: ["@x/ui", "@x/contracts"], test: ["@x/fresh"] },
      "@x/components": ["@x/ui"],
      "@x/contracts": { src: [] },
    },
  },
};
const inArea = (path: string, code: string) => ({
  code,
  filename: join(cwd, path),
  settings: perArea,
});
const freshAndComponents = "import { fake } from '@x/fresh'; import { card } from '@x/components';";
const onlyComponents = {
  message:
    /"@x\/app" may not import the workspace package "@x\/components"; it may import "@x\/ui", "@x\/contracts", "@x\/fresh"/,
};
createRuleTester(cwd).run("module-boundaries directions per area", moduleBoundariesRule, {
  valid: [],
  invalid: [
    {
      ...inArea("apps/app/src/booking/util/a.util.ts", usesFresh),
      errors: [
        {
          message:
            /may not import the workspace package "@x\/fresh"; it may import "@x\/ui", "@x\/contracts" \(/,
        },
      ],
    },
    {
      ...inArea("apps/app/test/booking/a.test.ts", freshAndComponents),
      errors: [onlyComponents],
    },
    { ...inArea("apps/app/scripts/seed.ts", freshAndComponents), errors: [onlyComponents] },
    { ...inArea("apps/app/metro.config.js", freshAndComponents), errors: [onlyComponents] },
    ...["index.js", "api/booking.ts", "api/booking.config.ts"].map((path) => ({
      ...inArea(`apps/app/${path}`, usesFresh),
      errors: [{ message: /may not import the workspace package "@x\/fresh"/ }],
    })),
    {
      ...inArea("apps/app/src/booking/util/a.test.ts", freshAndComponents),
      errors: [onlyComponents],
    },
    {
      ...inArea("packages/components/test/booking/a.test.ts", "import { a } from '@x/contracts';"),
      errors: [{ message: /"@x\/components" may not import .* it may import "@x\/ui"/ }],
    },
    {
      ...inArea("packages/contracts/test/booking/a.test.ts", "import { a } from '@x/ui';"),
      errors: [{ message: /"@x\/contracts" may not import .* it may import none/ }],
    },
  ],
});

it("stops the lint run on a wrong packageDirections", () => {
  const wrong = { architecture: { packageDirections: { "@x/app": { tests: ["@x/fresh"] } } } };
  expect(() =>
    lintCases("module-boundaries", cwd, [{ ...at("apps/app", usesFresh), settings: wrong }]),
  ).toThrow(/packageDirections maps/);
}, 60_000);

createRuleTester(cwd).run(
  "module-boundaries directions per area in options",
  moduleBoundariesRule,
  {
    valid: [],
    invalid: [
      {
        code: "import { a } from '@x/fresh'; import { b } from '@x/app';",
        filename: join(cwd, "packages/ui/test/booking/a.test.ts"),
        options: [{ packageDirections: { "@x/ui": { src: [], test: ["@x/fresh"] } } }],
        errors: [{ message: /"@x\/ui" may not import the workspace package "@x\/app"/ }],
      },
    ],
  },
);
