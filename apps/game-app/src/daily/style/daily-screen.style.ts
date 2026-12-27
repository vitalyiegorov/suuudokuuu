import { StyleSheet } from 'react-native-unistyles';

export const DailyScreenStyles = StyleSheet.create(theme => ({
    actionButton: {
        borderRadius: theme.radius.pill,
        minHeight: 56,
        width: '100%'
    },
    scrollContent: {
        gap: theme.spacing.lg,
        paddingBottom: 40
    },
    todayAction: {
        paddingBottom: theme.spacing.md,
        paddingHorizontal: theme.spacing.md
    }
}));
