import { Platform } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import type { UnistylesThemeInterface } from "@suuudokuuu/theme";

const systemFontStack =
  'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';

const isWeb = Platform.OS === "web";
const systemFont = isWeb ? { fontFamily: systemFontStack } : {};

const getInterFamily = (fontFamily: string) =>
  isWeb ? `${fontFamily}, ${systemFontStack}` : fontFamily;

const getTextSize = ({
  fontFamily: _unusedFontFamily,
  ...size
}: UnistylesThemeInterface["text"]["body"]) => size;

export const AppTextStyles = StyleSheet.create((theme) => ({
  body: getTextSize(theme.text.body),
  caption: getTextSize(theme.text.caption),
  captionStrong: getTextSize(theme.text.captionStrong),
  display: getTextSize(theme.text.display),
  heading: getTextSize(theme.text.heading),
  label: getTextSize(theme.text.label),
  overline: getTextSize(theme.text.overline),
  title: getTextSize(theme.text.title),
  bold: {
    fontFamily: getInterFamily(theme.text.label.fontFamily),
  },
  medium: {
    fontFamily: getInterFamily(theme.text.body.fontFamily),
  },
  systemBold: {
    fontWeight: "700",
    ...systemFont,
  },
  systemMedium: {
    fontWeight: "500",
    ...systemFont,
  },
  text: {
    textAlign: "start",
    variants: {
      tone: {
        danger: { color: theme.colors.danger },
        hint: { color: theme.colors.text.hint },
        inverse: { color: theme.colors.inkText },
        primary: { color: theme.colors.text.primary },
      },
    },
  },
}));
