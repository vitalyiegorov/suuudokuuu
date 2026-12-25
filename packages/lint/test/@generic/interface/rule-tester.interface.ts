import type { Rule } from "@oxlint/plugins";
import type { InvalidRuleCase } from "./invalid-rule-case.interface.ts";
import type { RuleCase } from "./rule-case.interface.ts";

export interface RuleTester {
  readonly run: (
    name: string,
    rule: Rule,
    cases: { readonly valid: readonly RuleCase[]; readonly invalid: readonly InvalidRuleCase[] },
  ) => void;
}
