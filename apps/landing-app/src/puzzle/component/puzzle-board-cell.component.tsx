import { isDefined, isPositiveNumber } from "@rnw-community/shared";

import type { PuzzleBoardCellInterface } from "../interface/puzzle-board-cell.interface.ts";

const GRID_SIZE = 9;

interface Props {
  cell: PuzzleBoardCellInterface;
  readonly cellIndex: number;
  readonly focusCellIndex?: number | undefined;
}

export const PuzzleBoardCell = ({ cell, cellIndex, focusCellIndex }: Props) => {
  const hasValue = isPositiveNumber(cell.value);
  const content = hasValue ? <span className="sudoku-cell__value">{cell.value}</span> : null;

  if (!isDefined(focusCellIndex)) {
    return <td className="sudoku-cell">{content}</td>;
  }

  const isSameRow = Math.trunc(cellIndex / GRID_SIZE) === Math.trunc(focusCellIndex / GRID_SIZE);
  const isSameColumn = cellIndex % GRID_SIZE === focusCellIndex % GRID_SIZE;
  const isPeer = isSameRow || isSameColumn;
  const isFocused = cellIndex === focusCellIndex;

  return (
    <td className="sudoku-cell" data-focus={isFocused} data-pattern={isPeer}>
      {content}
    </td>
  );
};
