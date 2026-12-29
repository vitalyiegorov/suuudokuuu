import { parsePuzzleGivens } from "../util/parse-puzzle-givens.util.ts";

import { PuzzleBoardRow } from "./puzzle-board-row.component.tsx";

import type { ReactNode } from "react";

const COLUMN_LABELS = Array.from({ length: 9 }, (_, index) => `c${index + 1}`);

interface Props {
  readonly givens: string;
  readonly children?: ReactNode;
  readonly label?: string;
  readonly focusCellIndex?: number | undefined;
}

export const PuzzleBoardTable = ({ children, focusCellIndex, givens, label }: Props) => (
  <table aria-label={label} className="sudoku-board">
    {children}
    <thead>
      <tr>
        <td className="sudoku-board__corner" />
        {COLUMN_LABELS.map((columnLabel) => (
          <th className="sudoku-board__column-header" key={columnLabel} scope="col">
            {columnLabel}
          </th>
        ))}
      </tr>
    </thead>
    <tbody>
      {parsePuzzleGivens(givens).map((row) => (
        <PuzzleBoardRow focusCellIndex={focusCellIndex} key={row.index} row={row} />
      ))}
    </tbody>
  </table>
);
