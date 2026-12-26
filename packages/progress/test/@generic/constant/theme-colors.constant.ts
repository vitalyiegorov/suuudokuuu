import type { ThemeColorsType } from '../../../src/custom-theme/type/theme-colors.type';

const white = '#ffffff';

export const themeColors: ThemeColorsType = {
    background: white,
    ink: white,
    inkText: white,
    overlayLight: white,
    overlayDark: white,
    danger: white,
    dangerText: white,
    accent: white,
    text: { primary: white, hint: white },
    board: { selected: white, selectedText: white, sameValue: white, sameValueText: white, error: white, filled: white, emptyText: white },
    candidate: { text: white, textSelected: white, fill: white, fillSelected: white, borderSelected: white },
    numpad: { track: white, trackFilled: white, trackFilledText: white, text: white },
    surface: { raised: white, raisedText: white, subtle: white, subtleText: white, subtleHint: white, group: white, border: white }
};
