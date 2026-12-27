import { StyleSheet } from 'react-native-unistyles';

import { gameGetHintFooterHeight } from '../util/game-get-hint-footer-height.util.ts';

const hintStepperButtonMinWidth = 80;

export const HintStepperStyles = StyleSheet.create((theme, rt) => ({
    stepperButton: {
        borderRadius: theme.radius.pill,
        height: gameGetHintFooterHeight(rt.fontScale),
        minWidth: hintStepperButtonMinWidth,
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
