import { StyleSheet } from 'react-native-unistyles';

const ReplayControlsMaxWidth = 480;

export const ReplayControlsStyles = StyleSheet.create(theme => ({
    container: {
        alignSelf: 'center',
        gap: theme.spacing.md,
        maxWidth: ReplayControlsMaxWidth,
        width: '100%'
    },
    card: {
        gap: theme.spacing.xs,
        width: '100%'
    },
    metaRow: {
        alignItems: 'center',
        direction: 'ltr',
        flexDirection: 'row',
        gap: theme.spacing.md,
        justifyContent: 'space-between',
        width: '100%'
    },
    metaText: {
        fontSize: theme.typography.size.sm,
        color: theme.colors.text.hint,
        fontWeight: '800'
    },
    metaValue: {
        color: theme.colors.text.primary,
        fontWeight: '900'
    },
    controlsRow: {
        alignItems: 'center',
        direction: 'ltr',
        flexDirection: 'row',
        gap: theme.spacing.lg,
        justifyContent: 'center',
        width: '100%'
    },
    navButton: {
        height: 52,
        width: 52
    },
    disabledButton: {
        opacity: 0.42
    }
}));
