import { useLingui } from "@lingui/react/macro";
import { use } from "react";
import { View, useWindowDimensions } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { AppLinkButton } from "../../chrome/component/app-link-button.component.tsx";
import { CellMarksConstant } from "../../game/constant/cell-marks.constant.ts";
import { HiddenFromAccessibilityPropsConstant } from "../../game/constant/hidden-from-accessibility-props.constant.ts";
import { PanelControlConstant } from "../../game/constant/panel-control.constant.ts";
import { GameContext } from "../../game/context/game.context.ts";
import { useGameSnapshot } from "../../game/hook/use-game-snapshot.hook.ts";
import { gameToggleMarkMode } from "../../game/util/game-toggle-mark-mode.util.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { GameMarkPadSelectorsEnum } from "../../game/enum/game-mark-pad-selectors.enum.ts";
import { GameMarkPadStyles as styles } from "../style/game-mark-pad.style.ts";
import { gameGetMarkPadLayout } from "../util/game-get-mark-pad-layout.util.ts";

import { GameClearMarksButtons } from "./game-clear-marks-buttons.component.tsx";
import { GameMarkPadLabel } from "./game-mark-pad-label.component.tsx";
import { GameMarkSwatch } from "./game-mark-swatch.component.tsx";

import type { GameMarkPadLayoutInterface } from "../interface/game-mark-pad-layout.interface.ts";

const maximumScale = 1.6;
const maximumHeightShare = 0.36;
const characterWidthRatio = 0.62;
const shapeWidthRatio = 1.6;
const buttonInsetWidth = 16;
const buttonCount = 3;
const clearButtonCount = 2;

const getLongestWordLength = (label: string): number =>
  Math.max(...label.split(" ").map((word) => word.length));

const getLabelSize = (
  layout: GameMarkPadLayoutInterface,
  labels: readonly [clear: string, clearAll: string, done: string],
  fontScale: number,
): number => {
  const [clearWidth, clearAllWidth, doneWidth] = labels.map(
    (label) => getLongestWordLength(label) * characterWidthRatio,
  );
  const clearWithShapeWidth = (clearWidth ?? 0) + shapeWidthRatio;
  const columnCount = layout.hasDoneRow ? clearButtonCount : buttonCount;
  const rowWidth = layout.groupWidth - layout.gap * (columnCount - 1);
  const fittingSize = layout.hasDoneRow
    ? (rowWidth / columnCount - buttonInsetWidth) /
      Math.max(clearWithShapeWidth, clearAllWidth ?? 0)
    : (rowWidth - buttonInsetWidth * columnCount) /
      (clearWithShapeWidth + (clearAllWidth ?? 0) + (doneWidth ?? 0));

  return Math.floor(
    Math.min(
      layout.labelSize * Math.min(fontScale, maximumScale),
      layout.buttonHeight * maximumHeightShare,
      fittingSize,
    ),
  );
};

export const GameMarkPad = () => {
  const { t } = useLingui();
  const { fontScale, height, width } = useWindowDimensions();
  const { theme } = use(ThemeContext);
  const { engine } = use(GameContext);
  const { activeMark, stepScript } = useGameSnapshot();

  const handleDone = () => {
    gameToggleMarkMode(engine);
  };

  const layout = gameGetMarkPadLayout(width, height);
  const labelSize = getLabelSize(layout, [t`Clear`, t`Clear all`, t`Done`], fontScale);
  const isPadHidden = isDefined(stepScript);
  const padPointerEvents = isPadHidden ? "none" : "auto";
  const swatchGroupStyles = [styles.group(layout), styles.swatchGroup(layout)];
  const doneStyles = [styles.button(layout), styles.doneButton(layout)];

  return (
    <View
      pointerEvents={padPointerEvents}
      style={styles.pad(layout, isPadHidden)}
      testID={GameMarkPadSelectorsEnum.Root}
      {...(isPadHidden && HiddenFromAccessibilityPropsConstant)}
    >
      <View accessibilityLabel={t`Mark color`} role="group" style={swatchGroupStyles}>
        {CellMarksConstant.map((mark) => (
          <GameMarkSwatch isActive={mark === activeMark} key={mark} layout={layout} mark={mark} />
        ))}
      </View>
      <View style={styles.group(layout)}>
        <GameClearMarksButtons labelSize={labelSize} layout={layout} />
        <AppLinkButton
          accessibilityLabel={t`Done`}
          hitSlop={PanelControlConstant.hitSlop}
          onPress={handleDone}
          size="compact"
          style={doneStyles}
          testID={GameMarkPadSelectorsEnum.DoneButton}
          variant="secondary"
        >
          <GameMarkPadLabel
            color={theme.colors.surface.subtleText}
            size={labelSize}
            text={t`Done`}
          />
        </AppLinkButton>
      </View>
    </View>
  );
};
