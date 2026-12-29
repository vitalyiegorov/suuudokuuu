import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { CellMarkEnum } from "@suuudokuuu/generator";
import { AppButton } from "@suuudokuuu/ui";
import { use } from "react";
import { Platform } from "react-native";

import { isEmptyArray } from "@rnw-community/shared";

import { CellMarkShape } from "../../game/component/cell-mark-shape.component.tsx";
import { PanelControlConstant } from "../../game/constant/panel-control.constant.ts";
import { useGameSnapshot } from "../../game/hook/use-game-snapshot.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { GameMarkPadSelectorsEnum } from "../../game/enum/game-mark-pad-selectors.enum.ts";
import { useClearMarks } from "../hook/use-clear-marks.hook.ts";
import { GameMarkPadStyles as styles } from "../style/game-mark-pad.style.ts";

import { GameMarkPadLabel } from "./game-mark-pad-label.component.tsx";

import type { GameMarkPadLayoutInterface } from "../interface/game-mark-pad-layout.interface.ts";
import type { MessageDescriptor } from "@lingui/core";

const clearColorLabels: Record<CellMarkEnum, MessageDescriptor> = {
  [CellMarkEnum.BLUE]: msg`Clear all blue circles`,
  [CellMarkEnum.YELLOW]: msg`Clear all yellow triangles`,
  [CellMarkEnum.PURPLE]: msg`Clear all purple diamonds`,
  [CellMarkEnum.ORANGE]: msg`Clear all orange squares`,
};

const shapeSizeRatio = 1.2;
const isWeb = Platform.OS === "web";

interface Props {
  readonly labelSize: number;
  readonly layout: GameMarkPadLayoutInterface;
}

export const GameClearMarksButtons = ({ labelSize, layout }: Props) => {
  const { i18n, t } = useLingui();
  const { theme } = use(ThemeContext);
  const { activeMark, cellMarks } = useGameSnapshot();
  const { handleClearAll, handleClearColor } = useClearMarks();

  const placedMarks = Object.values(cellMarks);
  const isColorEmpty = !placedMarks.includes(activeMark);
  const isBoardEmpty = isEmptyArray(placedMarks);
  const clearColorAccessibilityState = { disabled: isColorEmpty };
  const clearAllAccessibilityState = { disabled: isBoardEmpty };
  const isClearColorDisabled = isWeb && isColorEmpty;
  const isClearAllDisabled = isWeb && isBoardEmpty;
  const labelColor = theme.colors.surface.raisedText;
  const buttonStyles = styles.button(layout);
  const clearColorStyles = [buttonStyles, isColorEmpty && styles.disabledButton];
  const clearAllStyles = [
    buttonStyles,
    styles.clearAllButton,
    isBoardEmpty && styles.disabledButton,
  ];

  return (
    <>
      <AppButton
        accessibilityLabel={i18n._(clearColorLabels[activeMark])}
        accessibilityState={clearColorAccessibilityState}
        disabled={isClearColorDisabled}
        hitSlop={PanelControlConstant.hitSlop}
        onPress={handleClearColor}
        size="compact"
        style={clearColorStyles}
        testID={GameMarkPadSelectorsEnum.ClearColorButton}
        variant="inverted"
      >
        <GameMarkPadLabel color={labelColor} size={labelSize} text={t`Clear`}>
          <CellMarkShape
            mark={activeMark}
            outlineColor={labelColor}
            size={Math.round(labelSize * shapeSizeRatio)}
          />
        </GameMarkPadLabel>
      </AppButton>
      <AppButton
        accessibilityLabel={t`Clear all color marks`}
        accessibilityState={clearAllAccessibilityState}
        disabled={isClearAllDisabled}
        hitSlop={PanelControlConstant.hitSlop}
        onPress={handleClearAll}
        size="compact"
        style={clearAllStyles}
        testID={GameMarkPadSelectorsEnum.ClearAllButton}
        variant="inverted"
      >
        <GameMarkPadLabel color={labelColor} size={labelSize} text={t`Clear all`} />
      </AppButton>
    </>
  );
};
