import { i18n } from "@lingui/core";

import { announce } from "../../@generic/util/announce.util.ts";
import { CellMarkLabelsConstant } from "../constant/cell-mark-labels.constant.ts";

import type { FieldEngine } from "@suuudokuuu/field-core";
import type { CellMarkEnum } from "@suuudokuuu/generator";

export const gameSelectMark = (engine: FieldEngine, mark: CellMarkEnum): void => {
  engine.selectMark(mark);
  announce(i18n._(CellMarkLabelsConstant[mark]));
};
