import { CellMarkEnum } from "@suuudokuuu/generator";

import type { MarkColorsInterface } from "@suuudokuuu/theme";

export const CellMarkColorNamesConstant: Record<CellMarkEnum, keyof MarkColorsInterface> = {
  [CellMarkEnum.BLUE]: "blue",
  [CellMarkEnum.YELLOW]: "yellow",
  [CellMarkEnum.PURPLE]: "purple",
  [CellMarkEnum.ORANGE]: "orange",
};
