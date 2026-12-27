import { SpacingConstant } from '@suuudokuuu/theme';
import { appLayoutScreenIsWide } from '@suuudokuuu/ui';
import { StyleSheet } from 'react-native-unistyles';

import { AppIconButtonSize } from '../../../../chrome/constant/app-icon-button-size.constant.ts';
import { GamePanelConstant } from '../../../../game/constant/game-panel.constant.ts';
import { PanelControlConstant } from '../../../../game/constant/panel-control.constant.ts';
import { gameGetNumpadRowWidth } from '../../../../game/util/game-get-numpad-row-width.util.ts';

const GameInputToolsCountConstant = 5;
const gameInputToolsGapsWidth = SpacingConstant.sm * (GameInputToolsCountConstant - 1);
const GameInputToolsWideSizeConstant = Math.floor((GamePanelConstant.wideRowWidth - gameInputToolsGapsWidth) / GameInputToolsCountConstant);
const GameInputToolsMinRowWidthConstant =
    AppIconButtonSize * (GameInputToolsCountConstant - 1) + PanelControlConstant.primarySize + gameInputToolsGapsWidth;

const getNarrowRowWidth = (screenWidth: number): number =>
    Math.min(
        screenWidth - GamePanelConstant.horizontalPadding * 2,
        Math.max(gameGetNumpadRowWidth(screenWidth), GameInputToolsMinRowWidthConstant)
    );

export const GameInputToolsStyles = StyleSheet.create((theme, rt) => ({
    inputControls: (isLeftHanded: boolean, areToolsHidden: boolean) => {
        const isWideLayout = appLayoutScreenIsWide(rt.screen);
        const narrowFlexDirection = isLeftHanded ? 'row-reverse' : 'row';

        return {
            alignItems: 'center',
            alignSelf: 'center',
            direction: 'ltr',
            flexDirection: isWideLayout ? 'row' : narrowFlexDirection,
            gap: theme.spacing.sm,
            justifyContent: 'space-between',
            opacity: areToolsHidden ? 0 : 1,
            width: isWideLayout ? GamePanelConstant.wideRowWidth : getNarrowRowWidth(rt.screen.width)
        };
    },
    utilityGroup: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: theme.spacing.sm
    },
    toolButton: {
        borderRadius: PanelControlConstant.pillRadius,
        height: appLayoutScreenIsWide(rt.screen) ? GameInputToolsWideSizeConstant : AppIconButtonSize,
        width: appLayoutScreenIsWide(rt.screen) ? GameInputToolsWideSizeConstant : AppIconButtonSize
    },
    primaryToolButton: {
        borderRadius: PanelControlConstant.pillRadius,
        height: appLayoutScreenIsWide(rt.screen) ? GameInputToolsWideSizeConstant : PanelControlConstant.primarySize,
        width: appLayoutScreenIsWide(rt.screen) ? GameInputToolsWideSizeConstant : PanelControlConstant.primarySize
    }
}));
