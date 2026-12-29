import { describe, expect, it } from "bun:test";

import { MarkTintsConstant } from "../../src/theme/constant/mark-tints.constant.ts";
import { getMarkTints } from "../../src/theme/util/get-mark-tints.util.ts";

const surface = {
  raised: "#000000",
  raisedText: "#ffffff",
  subtle: "#444444",
  subtleText: "#ffffff",
  subtleHint: "#ffffff",
  group: "#000000",
  border: "#ffffff",
};

describe("getMarkTints", () => {
  it("follows the cell color, not the page color", () => {
    expect(
      getMarkTints({ background: "#2a3b4d", surface: { ...surface, raised: "#ffffff" } }),
    ).toBe(MarkTintsConstant.light);
    expect(getMarkTints({ background: "#010101", surface })).toBe(MarkTintsConstant.dark);
  });

  it("uses the deeper tints when the row highlight is darker than the brightest tint", () => {
    expect(
      getMarkTints({ background: "#000000", surface: { ...surface, subtle: "#333333" } }),
    ).toBe(MarkTintsConstant.deep);
  });

  it("measures a translucent row highlight over the page", () => {
    expect(
      getMarkTints({
        background: "#010101",
        surface: { ...surface, subtle: "rgba(255, 255, 255, 0.26)" },
      }),
    ).toBe(MarkTintsConstant.dark);
  });

  it("prefers the tints of the theme itself", () => {
    const markTints = { ...MarkTintsConstant.light };

    expect(getMarkTints({ background: "#000000", surface }, markTints)).toBe(markTints);
  });
});
