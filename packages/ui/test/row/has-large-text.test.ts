import { describe, expect, it } from "bun:test";

import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";

import { hasLargeText } from "../../src/row/util/has-large-text.util.ts";

describe("hasLargeText", () => {
  it("keeps the normal layout up to the largest size of compact text", () => {
    expect(hasLargeText(1)).toBe(false);
    expect(hasLargeText(CompactMaxFontSizeMultiplierConstant)).toBe(false);
  });

  it("switches the layout above the largest size of compact text", () => {
    expect(hasLargeText(CompactMaxFontSizeMultiplierConstant + 0.1)).toBe(true);
  });
});
