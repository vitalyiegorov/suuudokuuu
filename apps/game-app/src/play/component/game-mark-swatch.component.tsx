import { useLingui } from "@lingui/react/macro";
import { MarkColorsConstant, getMarkTints, getReadableColor } from "@suuudokuuu/theme";
import { AppPressable } from "@suuudokuuu/ui";
import { use } from "react";

import { getWebButtonStateProps } from "../../chrome/util/get-web-button-state-props.util.ts";
import { CellMarkShape } from "../../game/component/cell-mark-shape.component.tsx";
import { CellMarkColorNamesConstant } from "../../game/constant/cell-mark-color-names.constant.ts";
import { CellMarkLabelsConstant } from "../../game/constant/cell-mark-labels.constant.ts";
import { CellMarksConstant } from "../../game/constant/cell-marks.constant.ts";
import { PanelControlConstant } from "../../game/constant/panel-control.constant.ts";
import { GameContext } from "../../game/context/game.context.ts";
import { gameGetTooltipRef } from "../../game/util/game-get-tooltip-ref.util.ts";
import { gameSelectMark } from "../../game/util/game-select-mark.util.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { GameMarkPadSelectorsEnum } from "../../game/enum/game-mark-pad-selectors.enum.ts";
import { GameMarkPadStyles as styles } from "../style/game-mark-pad.style.ts";

import type { GameMarkPadLayoutInterface } from "../interface/game-mark-pad-layout.interface.ts";
import type { CellMarkEnum } from "@suuudokuuu/generator";
import type { ViewStyle } from "react-native";

const shapeSizeRatio = 0.5;

interface Props {
  readonly isActive: boolean;
  readonly layout: GameMarkPadLayoutInterface;
  readonly mark: CellMarkEnum;
}

export const GameMarkSwatch = ({ isActive, layout, mark }: Props) => {
  const { i18n } = useLingui();
  const { theme } = use(ThemeContext);
  const { engine } = use(GameContext);

  const handleSelect = () => {
    gameSelectMark(engine, mark);
  };

  const { buttonHeight, swatchWidth } = layout;
  const colorName = CellMarkColorNamesConstant[mark];
  const activeBorderColor = theme.hasErrorOutline
    ? theme.colors.ink
    : getReadableColor(
        MarkColorsConstant[colorName],
        theme.colors.ink,
        theme.colors.surface.raised,
      );
  const shortcut = CellMarksConstant.indexOf(mark) + 1;
  const label = i18n._(CellMarkLabelsConstant[mark]);
  const accessibilityState = { selected: isActive };
  const swatchStyle: ViewStyle = {
    backgroundColor: isActive
      ? getMarkTints(theme.colors, theme.markTints)[colorName]
      : theme.colors.surface.raised,
    borderColor: isActive ? activeBorderColor : theme.colors.surface.border,
    borderRadius: buttonHeight / 2,
    borderWidth: isActive ? 3 : 1,
    height: buttonHeight,
    width: swatchWidth,
  };

  const swatchStyles = [styles.frame, swatchStyle];

  const tooltipRef = gameGetTooltipRef(`${label} (${shortcut})`);

  return (
    <AppPressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={accessibilityState}
      {...getWebButtonStateProps(accessibilityState)}
      aria-keyshortcuts={String(shortcut)}
      hitSlop={PanelControlConstant.hitSlop}
      onPress={handleSelect}
      ref={tooltipRef}
      style={swatchStyles}
      testID={`${GameMarkPadSelectorsEnum.Swatch}.${mark}`}
    >
      <CellMarkShape
        mark={mark}
        outlineColor={theme.colors.surface.raisedText}
        size={Math.round(buttonHeight * shapeSizeRatio)}
      />
    </AppPressable>
  );
};
