import { appLayoutScreenIsWide } from '@suuudokuuu/ui';
import { MaxFontSizeMultiplierConstant } from '@suuudokuuu/ui/theme';
import { StyleSheet } from 'react-native-unistyles';

import { AppIconButtonSize } from '../../../@generic/components/app-icon-button/constant/app-icon-button-size.constant';
import { gameGetHintFooterHeight } from '../../utils/game-get-hint-footer-height.util';
import { gameGetHintMinHeight } from '../../utils/game-get-hint-min-height.util';

import type { EdgeInsets } from 'react-native-safe-area-context';

const hintPanelMaxWidth = 480;
const hintPanelControlSize = 44;
const hintPanelWideNarrationMinHeight = 66;

const hintPanelStepperButtonMinWidth = 80;

const getWideNarrationMinHeight = (fontScale: number): number =>
    hintPanelWideNarrationMinHeight * Math.min(fontScale, MaxFontSizeMultiplierConstant);

export const HintPanelStyles = StyleSheet.create((theme, rt) => ({
    region: (controlsTop: number, availableHeight: number, insets: EdgeInsets) => {
        const isWideLayout = appLayoutScreenIsWide(rt.screen);

        const bottom = isWideLayout
            ? AppIconButtonSize + theme.spacing.md
            : Math.max(insets.bottom, theme.spacing.md) +
              theme.spacing.md -
              (Math.max(rt.insets.bottom, theme.spacing.sm) + theme.spacing.xs);
        const controlsOffset = isWideLayout ? controlsTop : controlsTop + theme.spacing.md;
        const top = Math.min(controlsOffset, Math.max(0, availableHeight - bottom - gameGetHintMinHeight(rt.fontScale, rt.screen.height)));

        return {
            bottom,
            justifyContent: 'flex-start',
            left: isWideLayout ? 0 : insets.left + theme.spacing.md,
            position: 'absolute',
            right: isWideLayout ? 0 : insets.right + theme.spacing.md,
            top,
            zIndex: 10
        };
    },
    container: {
        alignSelf: 'center',
        flexGrow: appLayoutScreenIsWide(rt.screen) ? 0 : 1,
        flexShrink: 1,
        minHeight: 0,
        borderCurve: 'continuous',
        borderRadius: theme.radius.lg,
        borderWidth: 1,
        gap: theme.spacing.xs,
        maxWidth: hintPanelMaxWidth,
        padding: theme.spacing.md,
        width: '100%',
        overflow: 'hidden'
    },
    page: {
        flexGrow: 1,
        flexShrink: 1,
        gap: theme.spacing.sm,
        minHeight: appLayoutScreenIsWide(rt.screen) ? getWideNarrationMinHeight(rt.fontScale) : 0
    },
    header: { alignItems: 'center', flexDirection: 'row', flexShrink: 0 },
    dismissButton: { height: hintPanelControlSize, width: hintPanelControlSize },
    titles: { flex: 1 },
    technique: {
        color: theme.colors.text.hint,
        fontSize: theme.typography.size.sm,
        fontWeight: '800',
        textAlign: 'start'
    },
    techniqueChain: {
        color: theme.colors.text.hint,
        fontSize: theme.typography.size.xs,
        fontWeight: '600',
        textAlign: 'start'
    },
    actions: {
        alignItems: 'stretch',
        flexDirection: 'column',
        flexShrink: 0,
        gap: theme.spacing.sm,
        marginTop: appLayoutScreenIsWide(rt.screen) ? theme.spacing.md : theme.spacing.xs
    },
    footerButton: {
        borderRadius: theme.radius.pill,
        flex: 1,
        height: gameGetHintFooterHeight(rt.fontScale)
    },
    stepperButton: {
        borderRadius: theme.radius.pill,
        height: gameGetHintFooterHeight(rt.fontScale),
        minWidth: hintPanelStepperButtonMinWidth,
        ...(rt.fontScale > 1 && { flex: 1 })
    },
    disabledButton: { opacity: 0.4 },
    stepperCenter: { alignItems: 'center', ...(rt.fontScale <= 1 && { flex: 1 }) },
    stepperControls: { alignItems: 'center', flexDirection: 'row', gap: theme.spacing.sm },
    stepperLabel: {
        color: theme.colors.text.hint,
        fontSize: theme.typography.size.sm,
        fontVariant: ['tabular-nums'],
        fontWeight: '700',
        textAlign: 'center'
    }
}));
