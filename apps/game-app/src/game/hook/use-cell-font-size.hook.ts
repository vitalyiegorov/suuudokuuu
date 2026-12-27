import { useWindowDimensions } from "react-native";

import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { fontSizeMultipliers } from "../constant/font-size-multipliers.constant.ts";
import { getFittedFontSize } from "../util/get-fitted-font-size.util.ts";

const cellFontSizeDivider = 2.5;
const cellFontSizeCapDivider = 1.35;

export const useCellFontSize = (boardCellSize: number) => {
  const fontSizeMultiplier = fontSizeMultipliers[useSettings().fontSize];
  const { fontScale } = useWindowDimensions();

  return getFittedFontSize(
    (boardCellSize / cellFontSizeDivider) * fontSizeMultiplier,
    boardCellSize / cellFontSizeCapDivider,
    fontScale,
  );
};
