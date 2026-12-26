import { appLayoutScreenIsWide } from '@suuudokuuu/ui';
import { StyleSheet } from 'react-native-unistyles';

import { DigitButtonFontSizeCapDivider, DigitButtonFontSizeDivider } from '../constant/font-size.constant';
import { GameNumpadWideDigitSizeConstant } from '../constant/game-numpad-digits.constant';
import { PanelControlPillRadiusConstant } from '../constant/panel-control-size.constant';
import { gameGetNumpadDigitSize } from '../utils/game-get-numpad-digit-size.util';
import { getFittedFontSize } from '../utils/get-fitted-font-size.util';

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
            getDigitSize(rt.screen.width, rt.screen.height) / DigitButtonFontSizeDivider,
            getDigitSize(rt.screen.width, rt.screen.height) / DigitButtonFontSizeCapDivider,
            fontSizeMultiplier,
            fontScale
        )
    }),
    exhausted: {
        opacity: 0.35
    }
}));
