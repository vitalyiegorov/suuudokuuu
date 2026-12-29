import { PuzzleBoardCell } from "./puzzle-board-cell.component.tsx";

import type { PuzzleBoardRowInterface } from "../interface/puzzle-board-row.interface.ts";

interface Props {
  row: PuzzleBoardRowInterface;
  readonly focusCellIndex?: number | undefined;
}

export const PuzzleBoardRow = ({ focusCellIndex, row }: Props) => {
  const firstCellIndex = row.index * row.cells.length;
  const cells = row.cells.map((cell, column) => ({ cell, cellIndex: firstCellIndex + column }));

  return (
    <tr className="sudoku-board__row">
      <th className="sudoku-board__row-header" scope="row">
        r{row.index + 1}
      </th>
      {cells.map(({ cell, cellIndex }) => (
        <PuzzleBoardCell
          cell={cell}
          cellIndex={cellIndex}
          focusCellIndex={focusCellIndex}
          key={cell.label}
        />
      ))}
    </tr>
  );
};
