import { StyleSheet } from "react-native-unistyles";

const CompactStripHeight = 52;
const CompactStripPaddingVertical = 4;
const WideStripMinHeight = 0;
const WideStripPaddingVertical = 0;
const StripRadius = 28;
const CompactLabelFontSize = 9;
const CompactLabelLetterSpacing = 0;
const CompactLabelLineHeight = 11;
const CompactItemPaddingHorizontal = 4;
const CompactValueFontSize = 13;
const CompactValueLineHeight = 17;
const ItemGap = 3;
const ItemPaddingHorizontal = 7;
const LabelFontSize = 10;
const LabelLetterSpacing = 0.7;
const LabelLineHeight = 12;
const SeparatorHeight = 28;
const ValueFontSize = 15;
const ValueLetterSpacing = -0.2;
const ValueLineHeight = 20;

export const GameScreenMetricsStyles = StyleSheet.create((theme) => ({
  container: (isWideLayout: boolean) => ({
    alignSelf: isWideLayout ? "stretch" : "flex-start",
    backgroundColor: theme.colors.background,
    borderColor: "transparent",
    borderCurve: "continuous",
    borderRadius: StripRadius,
    borderWidth: 1,
    flexGrow: isWideLayout ? 1 : 0,
    flexShrink: 1,
    justifyContent: isWideLayout ? "space-between" : "flex-start",
    minHeight: isWideLayout ? WideStripMinHeight : CompactStripHeight,
    paddingVertical: isWideLayout ? WideStripPaddingVertical : CompactStripPaddingVertical,
    width: "auto",
  }),
  item: (isNarrowPhone: boolean) => ({
    flexBasis: "auto",
    flexGrow: 0,
    gap: ItemGap,
    paddingHorizontal: isNarrowPhone ? CompactItemPaddingHorizontal : ItemPaddingHorizontal,
  }),
  label: (isNarrowPhone: boolean) => ({
    fontSize: isNarrowPhone ? CompactLabelFontSize : LabelFontSize,
    letterSpacing: isNarrowPhone ? CompactLabelLetterSpacing : LabelLetterSpacing,
    lineHeight: isNarrowPhone ? CompactLabelLineHeight : LabelLineHeight,
  }),
  separator: {
    height: SeparatorHeight,
  },
  value: (isNarrowPhone: boolean) => ({
    fontSize: isNarrowPhone ? CompactValueFontSize : ValueFontSize,
    letterSpacing: ValueLetterSpacing,
    lineHeight: isNarrowPhone ? CompactValueLineHeight : ValueLineHeight,
    fontVariant: ["tabular-nums"],
    textAlign: "center",
  }),
}));
