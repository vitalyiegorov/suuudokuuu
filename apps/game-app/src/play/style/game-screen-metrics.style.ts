import { StyleSheet } from 'react-native-unistyles';

const CompactStripHeight = 52;
const CompactStripPaddingVertical = 4;
const WideStripMinHeight = 0;
const WideStripPaddingVertical = 0;
const CompactLabelFontSize = 9;
const CompactLabelLetterSpacing = 0.4;
const CompactLabelLineHeight = 11;
const CompactItemPaddingHorizontal = 5;
const CompactValueFontSize = 14;
const CompactValueLineHeight = 17;
const LabelFontSize = 10;
const LabelLetterSpacing = 0.9;
const LabelLineHeight = 12;
const ValueFontSize = 16;
const ValueLineHeight = 20;

export const GameScreenMetricsStyles = StyleSheet.create({
    container: (isWideLayout: boolean) => ({
        alignSelf: isWideLayout ? 'stretch' : 'flex-start',
        flexGrow: isWideLayout ? 1 : 0,
        justifyContent: isWideLayout ? 'space-between' : 'flex-start',
        minHeight: isWideLayout ? WideStripMinHeight : CompactStripHeight,
        paddingHorizontal: 0,
        paddingVertical: isWideLayout ? WideStripPaddingVertical : CompactStripPaddingVertical
    }),
    item: (isNarrowPhone: boolean) => ({
        gap: 3,
        minWidth: 0,
        paddingHorizontal: isNarrowPhone ? CompactItemPaddingHorizontal : 7,
        width: 'auto'
    }),
    label: (isNarrowPhone: boolean) => ({
        fontSize: isNarrowPhone ? CompactLabelFontSize : LabelFontSize,
        letterSpacing: isNarrowPhone ? CompactLabelLetterSpacing : LabelLetterSpacing,
        lineHeight: isNarrowPhone ? CompactLabelLineHeight : LabelLineHeight
    }),
    separator: {
        height: 28,
        marginHorizontal: 0
    },
    value: (isNarrowPhone: boolean) => ({
        fontVariant: ['tabular-nums'],
        fontWeight: '800',
        letterSpacing: -0.2,
        fontSize: isNarrowPhone ? CompactValueFontSize : ValueFontSize,
        lineHeight: isNarrowPhone ? CompactValueLineHeight : ValueLineHeight
    })
});
