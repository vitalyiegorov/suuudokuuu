import type { RuleCase } from "./rule-case.interface.ts";

export interface InvalidRuleCase extends RuleCase {
  readonly errors: number | readonly { readonly message: RegExp }[];
}
