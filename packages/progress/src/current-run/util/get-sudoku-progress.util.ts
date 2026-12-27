import { removeCellEventsFromField } from "@suuudokuuu/encoder";

import type { CurrentRunType } from "../type/current-run.type.ts";

const SudokuBlankCell = ".";

const countBlankCells = (sudokuString: string): number =>
  sudokuString.split("").filter((cell) => cell === SudokuBlankCell).length;

export const getSudokuProgress = (run: Pick<CurrentRunType, "sudokuString" | "timelineEvents">) => {
  const totalCells = countBlankCells(
    removeCellEventsFromField(run.sudokuString, [...run.timelineEvents]),
  );
  const filledCells = totalCells - countBlankCells(run.sudokuString);
  const percent = totalCells === 0 ? 0 : Math.round((filledCells / totalCells) * 100);

  return { filledCells, percent, totalCells };
};
