import { StyleSheet } from 'react-native-unistyles';

export const ScoringScreenStyles = StyleSheet.create(theme => ({
    scrollViewContent: {
        flexDirection: 'column',
        gap: theme.spacing.sm
    },
    section: {
        marginBottom: 16,
        width: '100%'
    },
    listItem: {
        marginStart: 12,
        marginVertical: 4
    },
    heading: {
        color: theme.colors.text.primary,
        fontSize: 16,
        fontWeight: 'bold',
        marginBottom: 8,
        marginTop: 16
    },
    text: {
        color: theme.colors.text.primary
    },
    value: {
        color: theme.colors.text.primary,
        fontVariant: ['tabular-nums'],
        fontWeight: 'bold'
    }
}));
