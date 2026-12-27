import { appLayoutScreenIsWide } from '@suuudokuuu/ui';
import { StyleSheet } from 'react-native-unistyles';

const CompactStripHeight = 52;
const CompactStripPaddingVertical = 4;
const WideStripMinHeight = 0;
const WideStripPaddingVertical = 0;
const CompactStripMaxScreenWidth = 360;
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

const isCompactStrip = (width: number, height: number): boolean =>
    !appLayoutScreenIsWide({ width, height }) && width <= CompactStripMaxScreenWidth;

export const GameScreenMetricsStyles = StyleSheet.create((_theme, rt) => ({
    container: {
        alignSelf: appLayoutScreenIsWide(rt.screen) ? 'stretch' : 'flex-start',
        flexGrow: appLayoutScreenIsWide(rt.screen) ? 1 : 0,
        justifyContent: appLayoutScreenIsWide(rt.screen) ? 'space-between' : 'flex-start',
        minHeight: appLayoutScreenIsWide(rt.screen) ? WideStripMinHeight : CompactStripHeight,
        paddingHorizontal: 0,
        paddingVertical: appLayoutScreenIsWide(rt.screen) ? WideStripPaddingVertical : CompactStripPaddingVertical
    },
    item: {
        gap: 3,
        minWidth: 0,
        paddingHorizontal: isCompactStrip(rt.screen.width, rt.screen.height) ? CompactItemPaddingHorizontal : 7,
        width: 'auto'
    },
    label: {
        fontSize: isCompactStrip(rt.screen.width, rt.screen.height) ? CompactLabelFontSize : LabelFontSize,
        letterSpacing: isCompactStrip(rt.screen.width, rt.screen.height) ? CompactLabelLetterSpacing : LabelLetterSpacing,
        lineHeight: isCompactStrip(rt.screen.width, rt.screen.height) ? CompactLabelLineHeight : LabelLineHeight
    },
    separator: {
        height: 28,
        marginHorizontal: 0
    },
    value: {
        fontVariant: ['tabular-nums'],
        fontWeight: '800',
        letterSpacing: -0.2,
        fontSize: isCompactStrip(rt.screen.width, rt.screen.height) ? CompactValueFontSize : ValueFontSize,
        lineHeight: isCompactStrip(rt.screen.width, rt.screen.height) ? CompactValueLineHeight : ValueLineHeight
    }
}));
