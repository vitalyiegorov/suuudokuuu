import { afterAll } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { workspaceNameRule } from "../../src/structure/rule/workspace-name.rule.ts";
import { createRuleTester } from "../@generic/util/create-rule-tester.util.ts";

const cwd = mkdtempSync(join(tmpdir(), "workspace-name-"));
afterAll(() => {
  rmSync(cwd, { recursive: true, force: true });
});
for (const [workspace, name] of [
  ["apps/landing-app", "@x/landing-app"],
  ["apps/game-app", "@x/game"],
  ["apps/web", "@x/web"],
  ["packages/ui", "@x/design-system"],
] as const) {
  mkdirSync(join(cwd, workspace), { recursive: true });
  writeFileSync(join(cwd, workspace, "package.json"), JSON.stringify({ name }));
}
const at = (path: string) => ({
  code: "export const a = 1;",
  filename: join(cwd, path),
});

createRuleTester(cwd).run("workspace-name", workspaceNameRule, {
  valid: [
    at("apps/landing-app/src/home/constant/a.constant.ts"),
    at("packages/ui/src/index.ts"),
    at("scripts/build.ts"),
  ],
  invalid: [
    {
      ...at("apps/web/src/home/constant/a.constant.ts"),
      errors: [{ message: /"apps\/web" must end in "-app"/ }],
    },
    {
      ...at("apps/game-app/next.config.ts"),
      errors: [{ message: /"@x\/game" must be named after its folder "game-app"/ }],
    },
    {
      ...at("apps/unnamed-app/next.config.ts"),
      errors: [{ message: /must be named after its folder "unnamed-app"/ }],
    },
  ],
});
