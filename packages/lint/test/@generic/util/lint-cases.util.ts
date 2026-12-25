import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { RuleCaseInterface } from "../interface/rule-case.interface.ts";

const plugin = fileURLToPath(new URL("../constant/case-plugin.constant.ts", import.meta.url));

interface Diagnostic {
  readonly code?: string;
  readonly filename: string;
  readonly message: string;
}

interface Report {
  readonly diagnostics: readonly Diagnostic[];
  readonly number_of_files: number;
}

const isReport = (value: unknown): value is Report =>
  typeof value === "object" && value !== null && "diagnostics" in value;

/** Lints every case with one rule in a single `bun lint` run and returns the messages of each case. */
export function lintCases(
  rule: string,
  cwd: string,
  cases: readonly RuleCaseInterface[],
): readonly (readonly string[])[] {
  const scratch = mkdtempSync(join(tmpdir(), "rule-tester-"));
  try {
    for (const [index, ruleCase] of cases.entries()) {
      const directory = join(scratch, "cases", String(index));
      mkdirSync(directory, { recursive: true });
      writeFileSync(join(directory, "case.json"), JSON.stringify({ ...ruleCase, cwd }));
      writeFileSync(join(directory, basename(ruleCase.filename)), ruleCase.code);
    }
    // The plugin loader needs a default export.
    writeFileSync(
      join(scratch, "plugin.js"),
      `export { CasePluginConstant as default } from ${JSON.stringify(plugin)};`,
    );
    writeFileSync(
      join(scratch, "config.json"),
      JSON.stringify({
        plugins: [],
        categories: { correctness: "off" },
        jsPlugins: [{ name: "architecture", specifier: "./plugin.js" }],
        rules: { [`architecture/${rule}`]: "error" },
      }),
    );
    const flags = ["--no-script", "--no-inline-config", "--no-ignore", "--config", "config.json"];
    const { stderr, stdout } = Bun.spawnSync(
      [process.execPath, "lint", ...flags, "--format", "json", "cases"],
      { cwd: scratch },
    );
    if (stdout.length === 0) {
      throw new Error(stderr.toString());
    }
    const report: unknown = JSON.parse(stdout.toString());
    if (!isReport(report)) {
      throw new Error(`Unexpected lint report: ${stdout.toString()}`);
    }
    if (report.number_of_files !== cases.length) {
      throw new Error(`Linted ${report.number_of_files} of ${cases.length} cases`);
    }
    // A parse error or a crash is reported too, but without the rule's code. It must not pass for a rejection.
    const stray = report.diagnostics.find(({ code }) => code !== `architecture(${rule})`);
    if (stray !== undefined) {
      throw new Error(`${stray.filename}: ${stray.message}`);
    }
    return cases.map((_case, index) =>
      report.diagnostics
        .filter(({ filename }) => filename.split("/").at(-2) === String(index))
        .map(({ message }) => message),
    );
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}
