import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import type { Context, Rule } from "@oxlint/plugins";
import { PluginConstant } from "../../../src/plugin/constant/plugin.constant.ts";
import type { RuleCaseInterface } from "../interface/rule-case.interface.ts";

const isCase = (value: unknown): value is RuleCaseInterface & { readonly cwd: string } =>
  typeof value === "object" && value !== null && "cwd" in value;

function caseContext(context: Context): Context {
  const ruleCase: unknown = JSON.parse(
    readFileSync(join(dirname(context.filename), "case.json"), "utf8"),
  );
  if (!isCase(ruleCase)) {
    throw new Error(`${context.filename} has no case`);
  }
  const { cwd, filename, options = [], settings = {} } = ruleCase;
  const own = { ...context, cwd, filename, options, settings };
  Object.setPrototypeOf(own, context);
  return own;
}

const wrapRule = (rule: Rule): Rule => ({
  ...rule,
  create: (context) => {
    const visitor = rule.create?.(caseContext(context));
    if (visitor === undefined) {
      throw new Error("The rule has no create function");
    }
    return visitor;
  },
});

/** The plugin under test. Each rule sees the path, options and settings of its case instead of the scratch file's. */
export const CasePluginConstant = {
  meta: PluginConstant.meta,
  rules: Object.fromEntries(
    Object.entries(PluginConstant.rules).map(([name, rule]) => [name, wrapRule(rule)]),
  ),
};
