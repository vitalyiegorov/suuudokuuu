import { describe, expect, it } from "bun:test";

import { getVisibleMistakeCell } from "../../src/game/util/get-visible-mistake-cell.util.ts";

const mistakeCell = { x: 4, y: 2, value: 6, group: 1 };
const notes = [3];
const snapshot = { candidates: { "2-4": notes }, mistakes: 2, sudokuString: "board-a" };
const mistakeRecord = {
  cell: mistakeCell,
  mistakes: snapshot.mistakes,
  sudokuString: snapshot.sudokuString,
  notes,
};

describe("getVisibleMistakeCell", () => {
  it("returns null without a record", () => {
    expect(getVisibleMistakeCell(null, snapshot)).toBeNull();
  });

  it("returns the cell while the snapshot still matches the record", () => {
    expect(getVisibleMistakeCell(mistakeRecord, snapshot)).toBe(mistakeCell);
  });

  it("hides the cell after another mistake", () => {
    expect(getVisibleMistakeCell(mistakeRecord, { ...snapshot, mistakes: 3 })).toBeNull();
  });

  it("hides the cell after the board changed", () => {
    expect(
      getVisibleMistakeCell(mistakeRecord, { ...snapshot, sudokuString: "board-b" }),
    ).toBeNull();
  });

  it("hides the rejected digit when the player edits notes in its cell", () => {
    expect(
      getVisibleMistakeCell(mistakeRecord, { ...snapshot, candidates: { "2-4": [3, 5] } }),
    ).toBeNull();
    expect(
      getVisibleMistakeCell(mistakeRecord, {
        ...snapshot,
        candidates: { ...snapshot.candidates, "2-5": [5] },
      }),
    ).toBe(mistakeCell);
  });
});
