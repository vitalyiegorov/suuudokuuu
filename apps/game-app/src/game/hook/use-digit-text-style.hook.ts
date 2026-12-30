import { useWindowDimensions } from "react-native";

import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { fontSizeMultipliers } from "../constant/font-size-multipliers.constant.ts";
import { DigitButtonStyles } from "../style/digit-button.style.ts";

export const useDigitTextStyle = (size: number | undefined) => {
  const { fontScale } = useWindowDimensions();
  const { fontSize } = useSettings();

  return DigitButtonStyles.digitText(fontSizeMultipliers[fontSize], fontScale, size);
};
