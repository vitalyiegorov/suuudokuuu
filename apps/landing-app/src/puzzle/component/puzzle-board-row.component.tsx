import { PuzzleBoardCell } from './puzzle-board-cell.component.tsx';

import type { PuzzleBoardRowInterface } from '../interface/puzzle-board-row.interface.ts';

interface Props {
    row: PuzzleBoardRowInterface;
}

export const PuzzleBoardRow = ({ row }: Props) => (
    <tr className="sudoku-board__row">
        <th className="sudoku-board__row-header" scope="row">
            r{row.index + 1}
        </th>
        {row.cells.map(cell => (
            <PuzzleBoardCell cell={cell} key={cell.label} />
        ))}
    </tr>
);
