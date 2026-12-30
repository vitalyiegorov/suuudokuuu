import { StyleSheet } from "react-native-unistyles";

import { PanelControlConstant } from "../constant/panel-control.constant.ts";
import { gameGetDigitButtonSize } from "../util/game-get-digit-button-size.util.ts";
import { getFittedFontSize } from "../util/get-fitted-font-size.util.ts";

const digitFontSizeDivider = 2.5;
const digitFontSizeCapDivider = 1.4;

export const DigitButtonStyles = StyleSheet.create((theme, rt) => ({
  button: {
    alignItems: "center",
    borderRadius: PanelControlConstant.pillRadius,
    height: "100%",
    justifyContent: "center",
    overflow: "visible",
    position: "relative",
    width: "100%",
  },
  container: {
    height: gameGetDigitButtonSize(rt.screen.width, rt.screen.height),
    position: "relative",
    width: gameGetDigitButtonSize(rt.screen.width, rt.screen.height),
  },
  digitText: (fontSizeMultiplier: number, fontScale: number, size: number | undefined) => {
    const buttonSize = size ?? gameGetDigitButtonSize(rt.screen.width, rt.screen.height);

    return {
      fontSize: getFittedFontSize(
        (buttonSize / digitFontSizeDivider) * fontSizeMultiplier,
        buttonSize / digitFontSizeCapDivider,
        fontScale,
      ),
    };
  },
  sizedContainer: (size: number) => ({
    height: size + theme.spacing.xs,
    position: "relative",
    width: size + theme.spacing.xs,
  }),
  text: {
    zIndex: 1,
  },
  exhausted: {
    opacity: theme.state.disabledOpacity,
  },
}));
