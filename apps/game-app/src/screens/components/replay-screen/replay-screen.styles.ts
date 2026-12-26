import { appLayoutScreenIsWide } from '@suuudokuuu/ui';
import { StyleSheet } from 'react-native-unistyles';

import { GameSidePanelWidthConstant } from '../../../game/constant/game-side-panel-width.constant.ts';

const ReplayScreenWidthMultiplier = 2;
const ReplayScreenEdgeSpacing = 18;

export const ReplayScreenStyles = StyleSheet.create((theme, rt) => ({
    container: {
        alignSelf: 'center',
        flex: 1,
        flexDirection: 'column',
        gap: 18,
        maxWidth: theme.contentWidth.standard * ReplayScreenWidthMultiplier,
        paddingBottom: rt.insets.bottom + ReplayScreenEdgeSpacing,
        paddingHorizontal: 20,
        paddingTop: 22,
        width: '100%'
    },
    content: {
        flex: 1,
        flexDirection: appLayoutScreenIsWide(rt.screen) ? 'row' : 'column',
        gap: theme.spacing.xl
    },
    fieldWrapper: {
        alignItems: 'center',
        flexGrow: 1,
        flexShrink: 1,
        justifyContent: 'center',
        minHeight: 0,
        minWidth: 0
    },
    controlsColumn: {
        flexShrink: 0,
        gap: 18,
        width: appLayoutScreenIsWide(rt.screen) ? GameSidePanelWidthConstant : '100%'
    }
}));
