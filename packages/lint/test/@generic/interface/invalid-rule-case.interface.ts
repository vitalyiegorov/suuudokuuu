import type { RuleCaseInterface } from "./rule-case.interface.ts";

export interface InvalidRuleCaseInterface extends RuleCaseInterface {
  readonly errors: number | readonly { readonly message: RegExp }[];
}
