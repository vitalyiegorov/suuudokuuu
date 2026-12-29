import { TechniqueExampleCellCandidates } from "./technique-example-cell-candidates.component.tsx";
import { TechniqueExampleCellValue } from "./technique-example-cell-value.component.tsx";

import type { TechniqueExampleCellInterface } from "../interface/technique-example-cell.interface.ts";

interface Props {
  cell: TechniqueExampleCellInterface;
}

export const TechniqueExampleCell = ({ cell }: Props) => {
  const isPlaced = cell.placedValue > 0;
  const showsValue = cell.value > 0 || isPlaced;
  const content = showsValue ? (
    <TechniqueExampleCellValue cell={cell} />
  ) : (
    <TechniqueExampleCellCandidates cell={cell} />
  );

  return (
    <td
      className="sudoku-cell"
      data-pattern={cell.isPatternCell}
      data-placed={isPlaced}
      data-target={cell.isTargetCell}
    >
      {content}
    </td>
  );
};
