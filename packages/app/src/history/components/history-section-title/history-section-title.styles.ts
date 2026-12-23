import { StyleSheet } from 'react-native-unistyles';

export const HistorySectionTitleStyles = StyleSheet.create(theme => ({
    title: {
        color: theme.colors.text.primary,
        fontSize: 20,
        fontWeight: '800',
        letterSpacing: -0.45,
        lineHeight: 25,
        textAlign: 'start'
    }
}));
