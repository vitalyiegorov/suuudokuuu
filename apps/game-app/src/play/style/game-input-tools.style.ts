import { SpacingConstant } from "@suuudokuuu/theme";
import { appLayoutScreenIsWide } from "@suuudokuuu/ui";
import { StyleSheet } from "react-native-unistyles";

import { AppIconButtonSize } from "../../chrome/constant/app-icon-button-size.constant.ts";
import { GamePanelConstant } from "../../game/constant/game-panel.constant.ts";
import { PanelControlConstant } from "../../game/constant/panel-control.constant.ts";
import { gameGetNumpadRowWidth } from "../../game/util/game-get-numpad-row-width.util.ts";

const minimumToolSize = 44;

const getGapsWidth = (toolCount: number): number => SpacingConstant.sm * (toolCount - 1);

const getWideToolSize = (toolCount: number): number =>
  Math.floor((GamePanelConstant.wideRowWidth - getGapsWidth(toolCount)) / toolCount);

const getNarrowRowWidth = (screenWidth: number, toolCount: number): number =>
  Math.min(
    screenWidth - GamePanelConstant.horizontalPadding * 2,
    Math.max(
      gameGetNumpadRowWidth(screenWidth),
      AppIconButtonSize * (toolCount - 1) +
        PanelControlConstant.primarySize +
        getGapsWidth(toolCount),
    ),
  );

const getNarrowPrimarySize = (screenWidth: number, toolCount: number): number =>
  Math.min(
    PanelControlConstant.primarySize,
    getNarrowRowWidth(screenWidth, toolCount) -
      getGapsWidth(toolCount) -
      minimumToolSize * (toolCount - 1),
  );

const getNarrowToolSize = (screenWidth: number, toolCount: number): number =>
  Math.min(
    AppIconButtonSize,
    Math.floor(
      (getNarrowRowWidth(screenWidth, toolCount) -
        getNarrowPrimarySize(screenWidth, toolCount) -
        getGapsWidth(toolCount)) /
        (toolCount - 1),
    ),
  );

export const GameInputToolsStyles = StyleSheet.create((theme, rt) => ({
  inputControls: (isLeftHanded: boolean, areToolsHidden: boolean, toolCount: number) => {
    const isWideLayout = appLayoutScreenIsWide(rt.screen);
    const narrowFlexDirection = isLeftHanded ? "row-reverse" : "row";

    return {
      alignItems: "center",
      alignSelf: "center",
      direction: "ltr",
      flexDirection: isWideLayout ? "row" : narrowFlexDirection,
      gap: theme.spacing.sm,
      justifyContent: "space-between",
      opacity: areToolsHidden ? 0 : 1,
      width: isWideLayout
        ? GamePanelConstant.wideRowWidth
        : getNarrowRowWidth(rt.screen.width, toolCount),
    };
  },
  utilityGroup: {
    alignItems: "center",
    flexDirection: "row",
    gap: theme.spacing.sm,
  },
  modeGroup: (isReversed: boolean) => ({
    alignItems: "center",
    flexDirection: isReversed ? "row-reverse" : "row",
    gap: theme.spacing.sm,
  }),
  toolButton: (isWideLayout: boolean, screenWidth: number, toolCount: number) => {
    const size = isWideLayout
      ? getWideToolSize(toolCount)
      : getNarrowToolSize(screenWidth, toolCount);

    return {
      borderRadius: PanelControlConstant.pillRadius,
      height: size,
      minHeight: size,
      width: size,
    };
  },
  primaryToolButton: (isWideLayout: boolean, screenWidth: number, toolCount: number) => {
    const size = isWideLayout
      ? getWideToolSize(toolCount)
      : getNarrowPrimarySize(screenWidth, toolCount);

    return {
      borderRadius: PanelControlConstant.pillRadius,
      height: size,
      minHeight: size,
      width: size,
    };
  },
}));
