import { describe, expect, it } from "bun:test";

import { getTileColumnCount } from "../../src/tile/util/get-tile-column-count.util.ts";

describe("getTileColumnCount", () => {
  it("puts four tiles in a row on every phone from 360 points, and three on the smallest", () => {
    expect(getTileColumnCount(320, 1)).toBe(3);
    expect(getTileColumnCount(360, 1)).toBe(4);
    expect(getTileColumnCount(440, 1)).toBe(4);
  });

  it("stops at six tiles on wide screens", () => {
    expect(getTileColumnCount(1280, 1)).toBe(6);
  });

  it("makes room for large text up to the largest size of a tile name", () => {
    expect(getTileColumnCount(402, 1.4)).toBe(3);
    expect(getTileColumnCount(402, 3)).toBe(3);
    expect(getTileColumnCount(320, 3)).toBe(2);
  });
});
