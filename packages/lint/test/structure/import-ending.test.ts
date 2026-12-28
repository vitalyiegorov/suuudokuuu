import { afterAll } from "bun:test";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { importEndingRule } from "../../src/structure/rule/import-ending.rule.ts";
import { createRuleTester } from "../@generic/util/create-rule-tester.util.ts";

const cwd = mkdtempSync(join(tmpdir(), "import-ending-"));
afterAll(() => {
  rmSync(cwd, { recursive: true, force: true });
});
for (const file of ["validate.mjs", "bell.m4a"]) {
  writeFileSync(join(cwd, file), "");
}
mkdirSync(join(cwd, "a.util"));

const at = (code: string) => ({ code, filename: join(cwd, "main.ts") });
const message = /Name the file with its ending/;

createRuleTester(cwd).run("import-ending", importEndingRule, {
  valid: [
    "import { a } from './a.util.ts';",
    "import { a } from './validate.mjs';",
    "import bell from './bell.m4a';",
    "import { a } from './alert.ts';",
    "import { a } from 'react';",
    "const load = () => import(`./a.screen.tsx`);",
    "const root = require('..');",
    "new Worker(new URL('../worker/a.worker.ts', import.meta.url), { name: './pool' });",
    "new Worker(QUEUE_NAME, run);",
  ].map((code) => at(code)),
  invalid: [
    "import { a } from './a';",
    "import { a } from './a.util';",
    "import { a } from './a.util.js';",
    "import missing from './missing.m4a';",
    "export { a } from './a';",
    "type A = import('./a').A;",
    "import a = require('./a');",
    "const a = require(`./a`);",
    "const load = (name: string) => import(name);",
    "new Worker('./a.worker');",
    "new SharedWorker(new URL('./a.worker', import.meta.url));",
  ].map((code) => ({ ...at(code), errors: [{ message }] })),
});
