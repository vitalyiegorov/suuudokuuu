import type { Rule } from "@oxlint/plugins";
import type { InvalidRuleCaseInterface } from "./invalid-rule-case.interface.ts";
import type { RuleCaseInterface } from "./rule-case.interface.ts";

export interface RuleTesterInterface {
  readonly run: (
    name: string,
    rule: Rule,
    cases: {
      readonly valid: readonly RuleCaseInterface[];
      readonly invalid: readonly InvalidRuleCaseInterface[];
    },
  ) => void;
}
