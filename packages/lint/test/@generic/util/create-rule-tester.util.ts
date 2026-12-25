import { beforeAll, describe, expect, it } from "bun:test";
import { PluginConstant } from "../../../src/plugin/constant/plugin.constant.ts";
import type { RuleTesterInterface } from "../interface/rule-tester.interface.ts";
import { lintCases } from "./lint-cases.util.ts";

/** Tests a rule through `bun lint`, rooted where the fixture paths live (`/r` unless given). */
export function createRuleTester(cwd = "/r"): RuleTesterInterface {
  return {
    run: (name, rule, { invalid, valid }) => {
      const ruleName = Object.entries(PluginConstant.rules).find(
        ([, value]) => value === rule,
      )?.[0];
      if (ruleName === undefined) {
        throw new Error(`${name}: the plugin does not register this rule`);
      }
      describe(name, () => {
        let messages: readonly (readonly string[])[] = [];
        beforeAll(() => {
          messages = lintCases(ruleName, cwd, [...valid, ...invalid]);
        }, 60_000);
        it.each(valid.map(({ filename }, index) => [index + 1, filename] as const))(
          "accepts case %i, %s",
          (position) => {
            expect(messages[position - 1]).toEqual([]);
          },
        );
        it.each(
          invalid.map(({ errors, filename }, index) => [index + 1, filename, errors] as const),
        )("rejects case %i, %s", (position, _filename, errors) => {
          const reported = messages[valid.length + position - 1] ?? [];
          expect(reported).toHaveLength(typeof errors === "number" ? errors : errors.length);
          if (typeof errors !== "number") {
            for (const [index, { message }] of errors.entries()) {
              expect(reported[index]).toMatch(message);
            }
          }
        });
      });
    },
  };
}
