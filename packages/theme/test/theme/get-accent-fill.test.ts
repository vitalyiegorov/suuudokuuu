import { describe, expect, it } from "bun:test";

import { getAccentFill } from "../../src/theme/util/get-accent-fill.util.ts";

describe("getAccentFill", () => {
  it("drops the transparency of the accent and picks the text with more contrast", () => {
    expect(getAccentFill("rgba(0, 0, 255, 0.28)")).toEqual({
      background: "rgb(0, 0, 255)",
      text: "#ffffff",
    });
    expect(getAccentFill("rgba(128, 138, 255, 0.9)")).toEqual({
      background: "rgb(128, 138, 255)",
      text: "#000000",
    });
    expect(getAccentFill("#8FA8C1")).toEqual({ background: "rgb(143, 168, 193)", text: "#000000" });
  });
});
