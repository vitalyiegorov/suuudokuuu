import { appLayoutScreenIsWide } from '@suuudokuuu/ui';
import { StyleSheet } from 'react-native-unistyles';

import { GameNumpadWideGapConstant } from '../constant/game-numpad-wide-gap.constant.ts';
import { GamePanelConstant } from '../constant/game-panel.constant.ts';
import { PanelControlConstant } from '../constant/panel-control.constant.ts';
import { gameGetNumpadDigitSize } from '../util/game-get-numpad-digit-size.util.ts';
import { getFittedFontSize } from '../util/get-fitted-font-size.util.ts';

const digitFontSizeDivider = 2.5;
const digitFontSizeCapDivider = 1.4;
const wideColumnCount = 3;
const wideDigitSize = Math.floor((GamePanelConstant.wideRowWidth - GameNumpadWideGapConstant * (wideColumnCount - 1)) / wideColumnCount);

const getDigitSize = (width: number, height: number): number =>
    appLayoutScreenIsWide({ width, height }) ? wideDigitSize : gameGetNumpadDigitSize(width);

export const DigitButtonStyles = StyleSheet.create((_theme, rt) => ({
    button: {
        alignItems: 'center',
        borderRadius: PanelControlConstant.pillRadius,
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
            (getDigitSize(rt.screen.width, rt.screen.height) / digitFontSizeDivider) * fontSizeMultiplier,
            getDigitSize(rt.screen.width, rt.screen.height) / digitFontSizeCapDivider,
            fontScale
        )
    }),
    exhausted: {
        opacity: 0.35
    }
}));
