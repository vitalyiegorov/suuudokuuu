import { appLayoutScreenIsWide } from '@suuudokuuu/ui';
import { StyleSheet } from 'react-native-unistyles';

import { GamePanelWideRowWidthConstant } from '../../../../game/constant/board-cell-size.constant.ts';
import { GameNumpadWideGapConstant } from '../../../../game/constant/game-numpad-digits.constant.ts';
import { gameGetNumpadRowWidth } from '../../../../game/utils/game-get-numpad-row-width.util.ts';

export const GameNumpadStyles = StyleSheet.create((theme, rt) => ({
    scroll: {
        flexGrow: 0,
        flexShrink: 1,
        minHeight: 0
    },
    scrollContent: {
        alignItems: 'center'
    },
    numpad: (isNumpadHidden: boolean) => ({
        alignSelf: 'center',
        direction: 'ltr',
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: appLayoutScreenIsWide(rt.screen) ? GameNumpadWideGapConstant : theme.spacing.sm,
        justifyContent: 'center',
        maxWidth: appLayoutScreenIsWide(rt.screen) ? GamePanelWideRowWidthConstant : gameGetNumpadRowWidth(rt.screen.width),
        opacity: isNumpadHidden ? 0 : 1
    })
}));
