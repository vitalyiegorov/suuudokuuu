import { msg } from "@lingui/core/macro";
import { CellMarkEnum } from "@suuudokuuu/generator";

import type { MessageDescriptor } from "@lingui/core";

export const CellMarkLabelsConstant: Record<CellMarkEnum, MessageDescriptor> = {
  [CellMarkEnum.BLUE]: msg`blue circle`,
  [CellMarkEnum.YELLOW]: msg`yellow triangle`,
  [CellMarkEnum.PURPLE]: msg`purple diamond`,
  [CellMarkEnum.ORANGE]: msg`orange square`,
};
