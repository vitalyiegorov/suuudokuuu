import { fileLayoutRule } from "../../src/structure/rule/file-layout.rule.ts";
import { createRuleTester } from "../@generic/util/create-rule-tester.util.ts";

const code = "export const value = 1;";

createRuleTester().run("file-layout without entry options", fileLayoutRule, {
  valid: [{ code, filename: "/r/apps/api/vite.config.ts" }],
  invalid: [
    { code, filename: "/r/apps/api/api/handler.ts", errors: [{ message: /outside src\// }] },
    { code, filename: "/r/apps/web/index.js", errors: [{ message: /outside src\// }] },
  ],
});

const kinds = { kinds: ["widget", "util"] };
createRuleTester().run("file-layout kinds option", fileLayoutRule, {
  valid: [
    { code, filename: "/r/apps/api/src/a/widget/a.widget.ts", options: [kinds] },
    { code, filename: "/r/apps/api/test/@generic/widget/a.widget.ts", options: [kinds] },
  ],
  invalid: [
    {
      code,
      filename: "/r/apps/api/src/a/service/a.service.ts",
      options: [kinds],
      errors: [{ message: /not a kind folder\. Kinds: widget, util/ }],
    },
    {
      code,
      filename: "/r/apps/api/src/a/widget/a.widget.ts",
      errors: [{ message: /not a kind folder/ }],
    },
  ],
});

const frameworkFiles = { frameworkDirs: ["apps/web/src/routes"], frameworkFiles: ["+page"] };
createRuleTester().run("file-layout frameworkFiles option", fileLayoutRule, {
  valid: [
    {
      code,
      filename: "/r/apps/web/src/routes/blog/page.ts",
      options: [{ frameworkDirs: ["apps/web/src/routes"] }],
    },
  ],
  invalid: [
    {
      code,
      filename: "/r/apps/web/src/routes/blog/page.ts",
      options: [frameworkFiles],
      errors: [{ message: /not a framework file name \(\+page\)/ }],
    },
  ],
});

createRuleTester().run("file-layout src/index.ts", fileLayoutRule, {
  valid: [
    {
      code,
      filename: "/r/libs/core/src/index.ts",
      options: [{ packageWorkspaces: ["libs/core"], workspaceRoots: ["libs"] }],
    },
  ],
  invalid: [
    {
      code,
      filename: "/r/packages/core/src/index.ts",
      options: [{ packageWorkspaces: ["libs/core"] }],
      errors: [{ message: /only in package workspaces/ }],
    },
  ],
});

const platformOptions = [{ platforms: ["tv"] }];
createRuleTester().run("file-layout platforms option", fileLayoutRule, {
  valid: [
    { code, filename: "/r/apps/a/src/b/provider/c.provider.tv.ts", options: platformOptions },
    { code, filename: "/r/apps/a/src/b/provider/c.provider.web.ts" },
  ],
  invalid: [
    {
      code,
      filename: "/r/apps/a/src/b/provider/c.provider.web.ts",
      options: platformOptions,
      errors: [{ message: /platform.*\(tv\)/ }],
    },
    {
      code,
      filename: "/r/apps/a/src/b/provider/c.provider.xbox.ts",
      errors: [{ message: /\(web, native, ios, android\)/ }],
    },
  ],
});

const web = { frameworkDirs: ["apps/web/src/app"] };
createRuleTester().run("file-layout framework folders and files", fileLayoutRule, {
  valid: [
    { code, filename: "/r/apps/web/src/app/@modal/page.tsx", options: [web] },
    { code, filename: "/r/apps/web/src/app/_components/page.tsx", options: [web] },
    { code, filename: "/r/apps/web/src/app/feed/(.)photo/page.tsx", options: [web] },
    { code, filename: "/r/apps/web/src/app/feed/(..)photo/page.tsx", options: [web] },
    { code, filename: "/r/apps/web/src/app/feed/(...)photo/page.tsx", options: [web] },
    { code, filename: "/r/apps/web/src/app/forbidden.tsx", options: [web] },
    { code, filename: "/r/apps/web/src/app/unauthorized.tsx", options: [web] },
    {
      code,
      filename: "/r/apps/web/src/routes/+page.server.ts",
      options: [
        { frameworkDirs: ["apps/web/src/routes"], frameworkFiles: ["+page.server", "+layout"] },
      ],
    },
    {
      code,
      filename: "/r/apps/web/src/routes/+layout.ts",
      options: [
        { frameworkDirs: ["apps/web/src/routes"], frameworkFiles: ["+page.server", "+layout"] },
      ],
    },
  ],
  invalid: [
    {
      code,
      filename: "/r/apps/web/src/app/(.)/Photo/page.tsx",
      options: [web],
      errors: [{ message: /Route folder/ }],
    },
    {
      code,
      filename: "/r/apps/web/src/app/@Modal/page.tsx",
      options: [web],
      errors: [{ message: /Route folder/ }],
    },
    {
      code,
      filename: "/r/apps/web/src/app/page.service.ts",
      options: [web],
      errors: [{ message: /not a framework file name/ }],
    },
  ],
});

const entries = { workspaceRoots: ["."], entryFiles: ["src/main.tsx", "src/vite-env.d.ts"] };
createRuleTester().run("file-layout entry files in src", fileLayoutRule, {
  valid: [
    { code, filename: "/r/src/main.tsx", options: [entries] },
    { code, filename: "/r/src/vite-env.d.ts", options: [entries] },
    { code, filename: "/r/vite-env.d.ts", options: [{ workspaceRoots: ["."] }] },
    { code, filename: "/r/env.d.ts", options: [{ workspaceRoots: ["."] }] },
    { code, filename: "/r/vite.config.mts", options: [{ workspaceRoots: ["."] }] },
    { code, filename: "/r/eslint.config.cts", options: [{ workspaceRoots: ["."] }] },
  ],
  invalid: [
    {
      code,
      filename: "/r/src/main.tsx",
      options: [{ workspaceRoots: ["."] }],
      errors: [{ message: /outside a module/ }],
    },
  ],
});

createRuleTester().run("file-layout test files and hook names", fileLayoutRule, {
  valid: [
    { code, filename: "/r/apps/a/test/b/c.test.tsx" },
    { code, filename: "/r/apps/a/src/b/hook/use-c.hook.ts" },
    { code, filename: "/r/apps/a/src/b/hook/use-c.hook.web.ts" },
  ],
  invalid: [
    {
      code,
      filename: "/r/apps/a/test/b/c.spec.tsx",
      errors: [{ message: /test\.ts\(x\)/ }],
    },
    {
      code,
      filename: "/r/apps/a/src/b/hook/bookings.hook.ts",
      errors: [{ message: /must be named use-<name>\.hook\.ts/ }],
    },
    {
      code,
      filename: "/r/apps/a/src/b/hook/usebookings.hook.ts",
      errors: [{ message: /use-<name>/ }],
    },
  ],
});
