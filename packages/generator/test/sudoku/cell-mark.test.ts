import { describe, expect, it } from "bun:test";

import { CellMarkEnum } from "../../src/sudoku/enum/cell-mark.enum.ts";

describe("CellMarkEnum", () => {
  it("keeps the names that saved games store", () => {
    expect(Object.values(CellMarkEnum).map(String)).toStrictEqual([
      "BLUE",
      "YELLOW",
      "PURPLE",
      "ORANGE",
    ]);
  });
});
