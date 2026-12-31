import { describe, expect, it } from "bun:test";

import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";

import { getTileColumnCount } from "../../src/tile/util/get-tile-column-count.util.ts";

const SmallestPhoneWidth = 320;
const PhoneWidth = 402;
const LargestPhoneWidth = 440;
const DesktopWidth = 1280;

describe("getTileColumnCount", () => {
  it("puts four tiles in a row on every phone from 360 points, and three on the smallest", () => {
    expect(getTileColumnCount(SmallestPhoneWidth, 1)).toBe(3);
    expect(getTileColumnCount(360, 1)).toBe(4);
    expect(getTileColumnCount(LargestPhoneWidth, 1)).toBe(4);
  });

  it("stops at six tiles on wide screens", () => {
    expect(getTileColumnCount(DesktopWidth, 1)).toBe(6);
  });

  it("makes room for large text up to the largest size of a tile name", () => {
    expect(getTileColumnCount(PhoneWidth, CompactMaxFontSizeMultiplierConstant)).toBe(3);
    expect(getTileColumnCount(PhoneWidth, 3)).toBe(3);
    expect(getTileColumnCount(SmallestPhoneWidth, 3)).toBe(2);
  });
});
