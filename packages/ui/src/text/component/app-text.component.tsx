import {
  CompactMaxFontSizeMultiplierConstant,
  DisplayMaxFontSizeMultiplierConstant,
  MaxFontSizeMultiplierConstant,
  TextStylesConstant,
} from "@suuudokuuu/theme";
import { use } from "react";
import {
  PixelRatio,
  Platform,
  type TextProps,
  type TextStyle,
  useWindowDimensions,
} from "react-native";

import { FitText } from "../../fit-text/component/fit-text.component.tsx";
import { SystemFontContext } from "../context/system-font.context.ts";
import { useAppTextStyles } from "../hook/use-app-text-styles.hook.ts";
import { AppTextStyles } from "../style/app-text.style.ts";

import type { TextVariantType } from "../type/text-variant.type.ts";

const VariantMaxFontSizeMultipliers: Partial<Record<TextVariantType, number>> = {
  display: DisplayMaxFontSizeMultiplierConstant,
  overline: CompactMaxFontSizeMultiplierConstant,
};

const RoomAroundLineRatio = 0.3;

interface Props extends Omit<TextProps, "ref"> {
  readonly tone?: "danger" | "hint" | "inverse" | "primary";
  readonly variant?: TextVariantType;
}

export const AppText = ({
  style,
  tone = "primary",
  variant = "body",
  maxFontSizeMultiplier = VariantMaxFontSizeMultipliers[variant] ?? MaxFontSizeMultiplierConstant,
  ...props
}: Props) => {
  const variantStyles = useAppTextStyles(variant);
  const hasSystemFont = use(SystemFontContext);
  const { fontScale } = useWindowDimensions();

  const styles = AppTextStyles.useVariants({ tone });

  const roomAroundLine = PixelRatio.roundToNearestPixel(
    TextStylesConstant[variant].fontSize *
      RoomAroundLineRatio *
      Math.min(fontScale, maxFontSizeMultiplier),
  );
  const uncutStyle: TextStyle | false = hasSystemFont &&
    Platform.OS !== "web" && {
      marginBottom: -roomAroundLine * 2,
      overflow: "visible",
      paddingVertical: roomAroundLine,
      top: -roomAroundLine,
    };
  const isShrunkTitle =
    Platform.OS === "ios" &&
    fontScale > 1 &&
    variant === "title" &&
    props.adjustsFontSizeToFit === true;
  const textStyles = [
    styles.text,
    variantStyles,
    uncutStyle,
    isShrunkTitle && { lineHeight: void 0 },
    style,
  ];

  return <FitText {...props} maxFontSizeMultiplier={maxFontSizeMultiplier} style={textStyles} />;
};
