import { expect, test } from "bun:test";

import { isOutOfMistakes, RelaxedMaxMistakesConstant } from "../../src/index.ts";

test("ends a limited run at its last mistake", () => {
  expect(isOutOfMistakes(1, 0)).toBe(true);
  expect(isOutOfMistakes(2, 3)).toBe(false);
  expect(isOutOfMistakes(3, 3)).toBe(true);
});

test("never ends a relaxed run", () => {
  expect(isOutOfMistakes(99, RelaxedMaxMistakesConstant)).toBe(false);
  expect(isOutOfMistakes(1000, RelaxedMaxMistakesConstant)).toBe(false);
});
