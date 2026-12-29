import { describe, expect, it } from "bun:test";

import { getHighlightedMarkTint } from "../../src/theme/util/get-highlighted-mark-tint.util.ts";

const surface = {
  raised: "#000000",
  raisedText: "#ffffff",
  subtle: "#646464",
  subtleText: "#ffffff",
  subtleHint: "#ffffff",
  group: "#000000",
  border: "#ffffff",
};

describe("getHighlightedMarkTint", () => {
  it("lifts a tint by a share of the step an ordinary cell takes", () => {
    expect(getHighlightedMarkTint("#0a1e32", { background: "#000000", surface })).toBe(
      "rgb(30, 50, 70)",
    );
  });

  it("lifts a tint less when it would become brighter than the row highlight", () => {
    expect(getHighlightedMarkTint("#5a5a5a", { background: "#000000", surface })).toBe(
      "rgb(100, 100, 100)",
    );
    expect(getHighlightedMarkTint("#646464", { background: "#000000", surface })).toBe(
      "rgb(100, 100, 100)",
    );
  });

  it("darkens a tint when the row highlight is darker than a cell", () => {
    expect(
      getHighlightedMarkTint("#c8c8ff", {
        background: "#ffffff",
        surface: { ...surface, raised: "#ffffff", subtle: "#9b9b9b" },
      }),
    ).toBe("rgb(165, 165, 220)");
  });
});
