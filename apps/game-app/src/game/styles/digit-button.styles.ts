import { appLayoutScreenIsWide } from '@suuudokuuu/ui';
import { StyleSheet } from 'react-native-unistyles';

import { DigitButtonFontSizeCapDivider, DigitButtonFontSizeDivider } from '../constant/font-size.constant.ts';
import { GameNumpadWideDigitSizeConstant } from '../constant/game-numpad-digits.constant.ts';
import { PanelControlPillRadiusConstant } from '../constant/panel-control-size.constant.ts';
import { gameGetNumpadDigitSize } from '../utils/game-get-numpad-digit-size.util.ts';
import { getFittedFontSize } from '../utils/get-fitted-font-size.util.ts';

const getDigitSize = (width: number, height: number): number =>
    appLayoutScreenIsWide({ width, height }) ? GameNumpadWideDigitSizeConstant : gameGetNumpadDigitSize(width);

export const DigitButtonStyles = StyleSheet.create((_theme, rt) => ({
    button: {
        alignItems: 'center',
        borderRadius: PanelControlPillRadiusConstant,
        height: '100%',
        justifyContent: 'center',
        overflow: 'visible',
        position: 'relative',
        width: '100%'
    },
    container: {
        height: getDigitSize(rt.screen.width, rt.screen.height),
        position: 'relative',
        width: getDigitSize(rt.screen.width, rt.screen.height)
    },
    digitText: (fontSizeMultiplier: number, fontScale: number) => ({
        fontSize: getFittedFontSize(
            (getDigitSize(rt.screen.width, rt.screen.height) / DigitButtonFontSizeDivider) * fontSizeMultiplier,
            getDigitSize(rt.screen.width, rt.screen.height) / DigitButtonFontSizeCapDivider,
            fontScale
        )
    }),
    exhausted: {
        opacity: 0.35
    }
}));
