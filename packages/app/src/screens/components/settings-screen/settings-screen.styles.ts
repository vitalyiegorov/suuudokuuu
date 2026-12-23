import { StyleSheet } from 'react-native-unistyles';

export const SettingsScreenStyles = StyleSheet.create(theme => ({
    scrollViewContent: {
        alignItems: 'stretch',
        flexDirection: 'column',
        gap: theme.spacing.lg,
        paddingBottom: theme.spacing.sm
    },
    primaryColumn: {
        gap: theme.spacing.lg,
        width: '100%'
    },
    secondaryColumn: {
        gap: theme.spacing.lg,
        width: '100%'
    }
}));
