import { Rect } from "react-native-svg";

import { gameGetCellCenter } from "../util/game-get-cell-center.util.ts";

import type { FieldWitnessOverlaySelectorsEnum } from "../enum/field-witness-overlay-selectors.enum.ts";
import type { CellInterface } from "@suuudokuuu/generator";

interface Props {
  readonly cell: CellInterface;
  readonly cellMargin: number;
  readonly cellSize: number;
  readonly stroke: string;
  readonly strokeWidth: number;
  readonly testID: FieldWitnessOverlaySelectorsEnum;
}

export const FieldWitnessOutline = ({
  cell,
  cellMargin,
  cellSize,
  stroke,
  strokeWidth,
  testID,
}: Props) => {
  const center = gameGetCellCenter(cell, cellSize, cellMargin);
  const size = cellSize - strokeWidth;
  const originX = center.x - size / 2;
  const originY = center.y - size / 2;

  return (
    <Rect
      fill="none"
      height={size}
      stroke={stroke}
      strokeWidth={strokeWidth}
      testID={testID}
      width={size}
      x={originX}
      y={originY}
    />
  );
};
