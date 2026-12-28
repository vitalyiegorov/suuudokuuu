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
        const messages: (readonly string[])[] = [];
        beforeAll(() => {
          messages.push(...lintCases(ruleName, cwd, [...valid, ...invalid]));
        }, 60_000);
        it.each(valid.map(({ filename }, index) => [index + 1, filename] as const))(
          "accepts case %i, %s",
          (position) => {
            expect(messages[position - 1]).toEqual([]);
          },
        );
        for (const [index, { errors, filename }] of invalid.entries()) {
          const expected = typeof errors === "number" ? [] : errors;
          const count = typeof errors === "number" ? errors : errors.length;
          it(`rejects case ${index + 1}, ${filename}`, () => {
            const reported = messages[valid.length + index];
            expect(reported).toHaveLength(count);
            for (const [position, { message }] of expected.entries()) {
              expect(reported?.[position]).toMatch(message);
            }
          });
        }
      });
    },
  };
}
