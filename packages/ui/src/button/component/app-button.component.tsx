import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { View } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { AppText } from "../../text/component/app-text.component.tsx";
import { AppButtonStyles } from "../style/app-button.style.ts";
import { appButtonGetTextColor } from "../util/app-button-get-text-color.util.ts";

import { AppButtonFrame } from "./app-button-frame.component.tsx";
import { AppButtonIcon } from "./app-button-icon.component.tsx";

import type { UnistylesThemeInterface } from "@suuudokuuu/theme";
import type { LucideIcon } from "lucide-react-native";
import type { ComponentProps } from "react";

const IconSize = 18;
const MinimumTextScale = 0.72;

interface Props extends Omit<ComponentProps<typeof AppButtonFrame>, "children"> {
  readonly detail?: string | undefined;
  readonly icon?: LucideIcon | undefined;
  readonly text: string;
}

export const AppButton = ({
  detail,
  icon,
  size = "md",
  style,
  text,
  variant = "primary",
  ...props
}: Props) => {
  const styles = AppButtonStyles.useVariants({ size, variant });

  const buttonStyles = [styles.button, style];
  const titleLineCount = isDefined(detail) ? 1 : 2;
  const textVariant = size === "lg" ? "heading" : "label";
  const getIconProps = (theme: UnistylesThemeInterface) => ({
    color: appButtonGetTextColor(theme, variant),
  });

  return (
    <AppButtonFrame {...props} size={size} style={buttonStyles} variant={variant}>
      <View style={styles.texts}>
        <View style={styles.titleLine}>
          {isDefined(icon) && <AppButtonIcon icon={icon} size={IconSize} uniProps={getIconProps} />}
          <AppText
            adjustsFontSizeToFit
            maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
            minimumFontScale={MinimumTextScale}
            numberOfLines={titleLineCount}
            style={styles.text}
            variant={textVariant}
          >
            {text}
          </AppText>
        </View>
        {isDefined(detail) && (
          <AppText
            adjustsFontSizeToFit
            maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
            minimumFontScale={MinimumTextScale}
            numberOfLines={1}
            style={styles.text}
            variant="captionStrong"
          >
            {detail}
          </AppText>
        )}
      </View>
    </AppButtonFrame>
  );
};
