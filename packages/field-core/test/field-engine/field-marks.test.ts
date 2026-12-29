import { describe, expect, it } from "bun:test";

import { CellMarkEnum, DifficultyEnum, getFieldCell } from "@suuudokuuu/generator";

import { FieldEngine } from "../../src/field-engine/class/field-engine.class.ts";
import { findStepScript } from "../../src/step-script/util/find-step-script.util.ts";

import type { CellInterface } from "@suuudokuuu/generator";

const sudokuString =
  ".3.678912672195348198342567.59761423426853791713924856961537284287419635345286179";

const createEngine = (): FieldEngine =>
  new FieldEngine({ sudokuString, difficulty: DifficultyEnum.Hell });
const getCell = (engine: FieldEngine, x: number, y: number): CellInterface =>
  getFieldCell(engine.getSnapshot().field, { x, y });
const getMarks = (engine: FieldEngine) => engine.getSnapshot().cellMarks;

describe("FieldEngine cell marks", () => {
  it("marks, recolors and unmarks a cell with the active color", () => {
    const engine = createEngine();

    engine.toggleCellMark(getCell(engine, 0, 0));
    engine.toggleCellMark(getCell(engine, 1, 0));
    expect(getMarks(engine)).toStrictEqual({ "0-0": CellMarkEnum.BLUE, "0-1": CellMarkEnum.BLUE });

    engine.selectMark(CellMarkEnum.YELLOW);
    engine.toggleCellMark(getCell(engine, 0, 0));
    expect(getMarks(engine)["0-0"]).toBe(CellMarkEnum.YELLOW);

    engine.toggleCellMark(getCell(engine, 0, 0));
    expect(getMarks(engine)).toStrictEqual({ "0-1": CellMarkEnum.BLUE });
  });

  it("removes the mark of one cell, whatever its color", () => {
    const engine = createEngine();

    engine.toggleCellMark(getCell(engine, 0, 0));
    engine.selectMark(CellMarkEnum.YELLOW);
    const marks = getMarks(engine);

    engine.removeCellMark(getCell(engine, 1, 0));
    expect(getMarks(engine)).toBe(marks);

    engine.removeCellMark(getCell(engine, 0, 0));
    expect(getMarks(engine)).toStrictEqual({});
    engine.undo();
    expect(getMarks(engine)).toStrictEqual(marks);
  });

  it("clears one color or all of them, each as a single undo step", () => {
    const engine = createEngine();

    engine.clearCellMarks();
    expect(engine.getSnapshot().canUndo).toBe(false);

    engine.toggleCellMark(getCell(engine, 0, 0));
    engine.toggleCellMark(getCell(engine, 1, 0));
    engine.selectMark(CellMarkEnum.PURPLE);
    engine.toggleCellMark(getCell(engine, 2, 0));
    const allMarks = getMarks(engine);

    engine.clearCellMarks(CellMarkEnum.ORANGE);
    expect(getMarks(engine)).toBe(allMarks);

    engine.clearCellMarks(CellMarkEnum.BLUE);
    expect(getMarks(engine)).toStrictEqual({ "0-2": CellMarkEnum.PURPLE });
    engine.clearCellMarks();
    expect(getMarks(engine)).toStrictEqual({});

    engine.undo();
    engine.undo();
    expect(getMarks(engine)).toStrictEqual(allMarks);
    engine.redo();
    expect(getMarks(engine)).toStrictEqual({ "0-2": CellMarkEnum.PURPLE });
  });

  it("undoes marks and placements in the order they were made", () => {
    const engine = createEngine();

    engine.toggleCellMark(getCell(engine, 0, 0));
    engine.placeValue(getCell(engine, 0, 0), 5);
    engine.toggleCellMark(getCell(engine, 2, 0));

    engine.undo();
    expect(getMarks(engine)).toStrictEqual({ "0-0": CellMarkEnum.BLUE });
    expect(getCell(engine, 0, 0).value).toBe(5);
    engine.undo();
    expect(getMarks(engine)).toStrictEqual({ "0-0": CellMarkEnum.BLUE });
    expect(getCell(engine, 0, 0).value).toBe(0);
    engine.undo();
    expect(getMarks(engine)).toStrictEqual({});
  });

  it("returns to the notes or digits it was opened from, and the notes button leads to notes", () => {
    const engine = createEngine();

    engine.toggleMarkMode();
    expect(engine.getSnapshot()).toMatchObject({ inputMode: "normal", isMarkMode: true });
    engine.toggleInputMode();
    expect(engine.getSnapshot()).toMatchObject({ inputMode: "candidate", isMarkMode: false });

    engine.toggleMarkMode();
    engine.toggleInputMode();
    expect(engine.getSnapshot()).toMatchObject({ inputMode: "candidate", isMarkMode: false });

    engine.toggleMarkMode();
    engine.toggleMarkMode();
    expect(engine.getSnapshot()).toMatchObject({ inputMode: "candidate", isMarkMode: false });
  });

  it("restores saved marks but starts outside the color mode", () => {
    const engine = createEngine();

    engine.toggleMarkMode();
    engine.toggleCellMark(getCell(engine, 0, 0));
    const restored = new FieldEngine(engine.serialize());

    expect(getMarks(restored)).toStrictEqual({ "0-0": CellMarkEnum.BLUE });
    expect(restored.getSnapshot().isMarkMode).toBe(false);
  });

  it("re-renders only the marked cell and leaves the board to an open hint", () => {
    const engine = createEngine();
    const previousStates = engine.getSnapshot().cellStates.flat();

    engine.toggleCellMark(getCell(engine, 0, 0));
    const changedStates = engine
      .getSnapshot()
      .cellStates.flat()
      .filter((state, index) => state !== previousStates[index]);
    expect(changedStates.map((state) => state.content.mark)).toStrictEqual([CellMarkEnum.BLUE]);

    const script = findStepScript(engine.Sudoku);
    if (script === null) {
      throw new Error("expected a hint");
    }
    engine.startStepScript(script);
    expect(engine.getSnapshot().cellStates[0]?.[0]?.content.mark).toBeUndefined();
    engine.stopStepScript();
    expect(engine.getSnapshot().cellStates[0]?.[0]?.content.mark).toBe(CellMarkEnum.BLUE);
  });
});
