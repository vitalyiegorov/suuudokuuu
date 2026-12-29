import { i18n } from "@lingui/core";
import { t } from "@lingui/core/macro";

import { announce } from "../../@generic/util/announce.util.ts";
import { CellMarkLabelsConstant } from "../constant/cell-mark-labels.constant.ts";

import { gameLeaveMarkPad } from "./game-leave-mark-pad.util.ts";

import type { FieldEngine } from "@suuudokuuu/field-core";

export const gameToggleMarkMode = (engine: FieldEngine): void => {
  gameLeaveMarkPad();
  engine.toggleMarkMode();

  const { activeMark, isMarkMode } = engine.getSnapshot();
  const markLabel = i18n._(CellMarkLabelsConstant[activeMark]);

  announce(isMarkMode ? t`Color marks on, ${markLabel}` : t`Color marks off`);
};
