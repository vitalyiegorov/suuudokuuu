import { useAppLayout } from "@suuudokuuu/ui";
import { useFocusEffect } from "expo-router";
import { use, useCallback } from "react";
import { View } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { AutoCandidatesButton } from "../../game/component/auto-candidates-button.component.tsx";
import { HintButton } from "../../game/component/hint-button.component.tsx";
import { InputModeButton } from "../../game/component/input-mode-button.component.tsx";
import { MarkModeButton } from "../../game/component/mark-mode-button.component.tsx";
import { RedoButton } from "../../game/component/redo-button.component.tsx";
import { UndoButton } from "../../game/component/undo-button.component.tsx";
import { HiddenFromAccessibilityPropsConstant } from "../../game/constant/hidden-from-accessibility-props.constant.ts";
import { GameContext } from "../../game/context/game.context.ts";
import { useCanMarkCells } from "../../game/hook/use-can-mark-cells.hook.ts";
import { useCurrentRunValue } from "../../game/hook/use-current-run-value.hook.ts";
import { useGameSnapshot } from "../../game/hook/use-game-snapshot.hook.ts";
import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { GameInputToolsStyles as styles } from "../style/game-input-tools.style.ts";

const baseToolCount = 5;

export const GameInputTools = () => {
  const { engine } = use(GameContext);
  const snapshot = useGameSnapshot();
  const { isLeftHanded } = useSettings();
  const { sizeClass, width } = useAppLayout();
  const isWideLayout = sizeClass === "wide";
  const canMarkCells = useCanMarkCells();
  const isHardcoreRun = useCurrentRunValue((currentRun) => currentRun.maxMistakes === 0);
  const canUseHistoryControls = useCurrentRunValue(
    (currentRun) => !currentRun.isChallengeRun && currentRun.maxMistakes !== 0,
  );

  useFocusEffect(
    useCallback(() => {
      if (!canMarkCells && engine.getSnapshot().isMarkMode) {
        engine.toggleMarkMode();
      }
    }, [canMarkCells, engine]),
  );

  const areToolsHidden = isDefined(snapshot.stepScript);
  const toolsPointerEvents = areToolsHidden ? "none" : "auto";
  const toolCount = canMarkCells ? baseToolCount + 1 : baseToolCount;
  const toolButtonStyle = styles.toolButton(isWideLayout, width, toolCount);

  return (
    <View
      pointerEvents={toolsPointerEvents}
      style={styles.inputControls(isLeftHanded, areToolsHidden, toolCount)}
      {...(areToolsHidden && HiddenFromAccessibilityPropsConstant)}
    >
      <View style={styles.utilityGroup}>
        {canUseHistoryControls ? (
          <>
            <UndoButton sizeStyle={toolButtonStyle} />
            <RedoButton sizeStyle={toolButtonStyle} />
          </>
        ) : null}
        {isHardcoreRun ? null : <AutoCandidatesButton sizeStyle={toolButtonStyle} />}
        <HintButton sizeStyle={toolButtonStyle} />
      </View>

      <View style={styles.modeGroup(isLeftHanded && !isWideLayout)}>
        {canMarkCells ? <MarkModeButton sizeStyle={toolButtonStyle} /> : null}
        <InputModeButton sizeStyle={styles.primaryToolButton(isWideLayout, width, toolCount)} />
      </View>
    </View>
  );
};
