import { SpacingConstant } from '@suuudokuuu/theme';
import { appLayoutScreenIsWide } from '@suuudokuuu/ui';
import { StyleSheet } from 'react-native-unistyles';

import { AppIconButtonSize } from '../../../../@generic/components/app-icon-button/constant/app-icon-button-size.constant.ts';
import { GamePanelHorizontalPaddingConstant, GamePanelWideRowWidthConstant } from '../../../../game/constant/board-cell-size.constant.ts';
import { PanelControlPillRadiusConstant, PanelControlPrimarySizeConstant } from '../../../../game/constant/panel-control-size.constant.ts';
import { gameGetNumpadRowWidth } from '../../../../game/utils/game-get-numpad-row-width.util.ts';

const GameInputToolsCountConstant = 5;
const gameInputToolsGapsWidth = SpacingConstant.sm * (GameInputToolsCountConstant - 1);
const GameInputToolsWideSizeConstant = Math.floor((GamePanelWideRowWidthConstant - gameInputToolsGapsWidth) / GameInputToolsCountConstant);
const GameInputToolsMinRowWidthConstant =
    AppIconButtonSize * (GameInputToolsCountConstant - 1) + PanelControlPrimarySizeConstant + gameInputToolsGapsWidth;

const getNarrowRowWidth = (screenWidth: number): number =>
    Math.min(
        screenWidth - GamePanelHorizontalPaddingConstant * 2,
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
            width: isWideLayout ? GamePanelWideRowWidthConstant : getNarrowRowWidth(rt.screen.width)
        };
    },
    utilityGroup: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: theme.spacing.sm
    },
    toolButton: {
        borderRadius: PanelControlPillRadiusConstant,
        height: appLayoutScreenIsWide(rt.screen) ? GameInputToolsWideSizeConstant : AppIconButtonSize,
        width: appLayoutScreenIsWide(rt.screen) ? GameInputToolsWideSizeConstant : AppIconButtonSize
    },
    primaryToolButton: {
        borderRadius: PanelControlPillRadiusConstant,
        height: appLayoutScreenIsWide(rt.screen) ? GameInputToolsWideSizeConstant : PanelControlPrimarySizeConstant,
        width: appLayoutScreenIsWide(rt.screen) ? GameInputToolsWideSizeConstant : PanelControlPrimarySizeConstant
    }
}));
