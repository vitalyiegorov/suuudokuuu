import { PuzzleBoardTable } from "./puzzle-board-table.component.tsx";

import type { ReactNode } from "react";

interface Props {
  givens: string;
  children: ReactNode;
}

export const PuzzleBoard = ({ children, givens }: Props) => (
  <div className="puzzle-board">
    <PuzzleBoardTable givens={givens}>
      <caption className="sudoku-board__caption">{children}</caption>
    </PuzzleBoardTable>
  </div>
);
