import { TechniqueExampleRow } from "./technique-example-row.component.tsx";

import type { TechniqueExampleInterface } from "../interface/technique-example.interface.ts";

const COLUMN_LABELS = Array.from({ length: 9 }, (_, index) => `c${index + 1}`);

interface Props {
  readonly captionId: string;
  example: TechniqueExampleInterface;
}

export const TechniqueExampleBoard = ({ captionId, example }: Props) => (
  <table aria-labelledby={captionId} className="sudoku-board">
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
      {example.rows.map((row) => (
        <TechniqueExampleRow key={row.index} row={row} />
      ))}
    </tbody>
  </table>
);
