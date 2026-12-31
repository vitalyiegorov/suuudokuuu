import { describe, expect, it } from "bun:test";

import { getLongestWordLength } from "../../src/text/util/get-longest-word-length.util.ts";

describe("getLongestWordLength", () => {
  it("counts the parts of a hyphenated name as separate words", () => {
    expect(getLongestWordLength("Box-Zeilen-Reduktion")).toBe("Reduktion".length);
  });

  it("finds the longest word of a name", () => {
    expect(getLongestWordLength("Просте розфарбування")).toBe("розфарбування".length);
  });
});
