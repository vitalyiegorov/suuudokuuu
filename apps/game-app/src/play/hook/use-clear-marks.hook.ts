import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { CellMarkEnum } from "@suuudokuuu/generator";
import { ImpactFeedbackStyle } from "expo-haptics";
import { use } from "react";

import { isDefined, isEmptyArray } from "@rnw-community/shared";

import { Alert } from "../../@generic/util/alert.util.ts";
import { announce } from "../../@generic/util/announce.util.ts";
import { GameContext } from "../../game/context/game.context.ts";
import { useCurrentRunValue } from "../../game/hook/use-current-run-value.hook.ts";
import { gameMarkCells } from "../../game/util/game-mark-cells.util.ts";
import { useVibration } from "../../preference/hook/use-vibration.hook.ts";

import type { MessageDescriptor } from "@lingui/core";

const clearColorQuestions: Record<CellMarkEnum, MessageDescriptor> = {
  [CellMarkEnum.BLUE]: msg`Clear all blue circles?`,
  [CellMarkEnum.YELLOW]: msg`Clear all yellow triangles?`,
  [CellMarkEnum.PURPLE]: msg`Clear all purple diamonds?`,
  [CellMarkEnum.ORANGE]: msg`Clear all orange squares?`,
};

const clearedColorLabels: Record<CellMarkEnum, MessageDescriptor> = {
  [CellMarkEnum.BLUE]: msg`blue circles cleared`,
  [CellMarkEnum.YELLOW]: msg`yellow triangles cleared`,
  [CellMarkEnum.PURPLE]: msg`purple diamonds cleared`,
  [CellMarkEnum.ORANGE]: msg`orange squares cleared`,
};

export const useClearMarks = () => {
  const { i18n, t } = useLingui();
  const { engine } = use(GameContext);
  const isHardcoreRun = useCurrentRunValue((currentRun) => currentRun.maxMistakes === 0);
  const [, hapticImpact] = useVibration();

  const clearMarks = (mark?: CellMarkEnum) => {
    gameMarkCells(engine, () => engine.clearCellMarks(mark));
    announce(isDefined(mark) ? i18n._(clearedColorLabels[mark]) : t`all color marks cleared`);
  };

  const requestClear = (mark?: CellMarkEnum) => {
    const placedMarks = Object.values(engine.getSnapshot().cellMarks);

    if (isDefined(mark) ? !placedMarks.includes(mark) : isEmptyArray(placedMarks)) {
      return;
    }

    hapticImpact(ImpactFeedbackStyle.Light);

    if (!isHardcoreRun) {
      clearMarks(mark);

      return;
    }

    Alert(
      isDefined(mark) ? i18n._(clearColorQuestions[mark]) : t`Clear all color marks?`,
      t`There is no Undo button in Hardcore`,
      [
        { text: t`Cancel`, style: "cancel" },
        { text: t`Clear`, style: "destructive", onPress: () => clearMarks(mark) },
      ],
    );
  };

  return {
    handleClearAll: () => requestClear(),
    handleClearColor: () => requestClear(engine.getSnapshot().activeMark),
  };
};
