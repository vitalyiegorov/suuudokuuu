import { describe, expect, it } from "bun:test";

import { getReadableColor } from "../../src/theme/util/get-readable-color.util.ts";

describe("getReadableColor", () => {
  it("keeps a color that is already readable", () => {
    expect(getReadableColor("#aaaaaa", "#ffffff", "#000000")).toBe("rgba(170, 170, 170, 1)");
  });

  it("moves a weak color only as far towards the strongest one as it needs", () => {
    expect(getReadableColor("#707070", "#ffffff", "#000000")).toBe("rgba(141, 141, 141, 1)");
  });

  it("falls back to the strongest color", () => {
    expect(getReadableColor("#808080", "#7f7f7f", "#808080")).toBe("#7f7f7f");
  });
});
