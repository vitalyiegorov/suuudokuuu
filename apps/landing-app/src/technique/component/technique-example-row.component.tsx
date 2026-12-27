import { TechniqueExampleCell } from './technique-example-cell.component.tsx';

import type { TechniqueExampleRowInterface } from '../interface/technique-example-row.interface.ts';

interface Props {
    row: TechniqueExampleRowInterface;
}

export const TechniqueExampleRow = ({ row }: Props) => (
    <tr className="sudoku-board__row">
        <th className="sudoku-board__row-header" scope="row">
            r{row.index + 1}
        </th>
        {row.cells.map(cell => (
            <TechniqueExampleCell cell={cell} key={cell.label} />
        ))}
    </tr>
);
