import { defaultSudokuConfig } from "@suuudokuuu/generator";
import { PixelRatio } from "react-native";

import type { CellInterface } from "@suuudokuuu/generator";

const { fieldGroupHeight, fieldGroupWidth, fieldSize } = defaultSudokuConfig;

const isInnerBlockEdge = (edge: number, groupSize: number): boolean =>
  edge > 0 && edge < fieldSize && edge % groupSize === 0;

export const gameGetCellGap = ({ x, y }: Pick<CellInterface, "x" | "y">, cellMargin: number) => {
  const gapBefore = PixelRatio.roundToNearestPixel(cellMargin / 2);
  const gapAfter = cellMargin - gapBefore;

  return {
    marginBottom: isInnerBlockEdge(y + 1, fieldGroupHeight) ? gapAfter : 0,
    marginLeft: isInnerBlockEdge(x, fieldGroupWidth) ? gapBefore : 0,
    marginRight: isInnerBlockEdge(x + 1, fieldGroupWidth) ? gapAfter : 0,
    marginTop: isInnerBlockEdge(y, fieldGroupHeight) ? gapBefore : 0,
  };
};
