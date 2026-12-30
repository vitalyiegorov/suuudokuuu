import { useLingui } from "@lingui/react/macro";
import { SpacingConstant } from "@suuudokuuu/theme";
import { AppText } from "@suuudokuuu/ui";
import { Platform, View, type ViewStyle } from "react-native";

import { i18nIsRightToLeftLocale } from "../../@generic/util/i18n-is-right-to-left-locale.util.ts";

import type { ReactNode } from "react";

const lineHeightRatio = 1.25;
const edgeSpace = Platform.select({ android: "\u00A0", default: "" });

interface Props {
  readonly children?: ReactNode;
  readonly color: string;
  readonly size: number;
  readonly text: string;
}

export const GameMarkPadLabel = ({ children, color, size, text }: Props) => {
  const { i18n } = useLingui();

  const rowStyle: ViewStyle = {
    alignItems: "center",
    flexDirection: i18nIsRightToLeftLocale(i18n.locale) ? "row-reverse" : "row",
    flexShrink: 1,
    gap: SpacingConstant.xs,
  };
  const textStyle = {
    color,
    flexShrink: 1,
    fontSize: size,
    lineHeight: Math.round(size * lineHeightRatio),
    textAlign: "center",
  } as const;

  return (
    <View style={rowStyle}>
      <AppText allowFontScaling={false} numberOfLines={2} style={textStyle} variant="label">
        {edgeSpace}
        {text}
        {edgeSpace}
      </AppText>
      {children}
    </View>
  );
};
