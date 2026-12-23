import { StyleSheet } from 'react-native-unistyles';

export const HeaderStyles = StyleSheet.create(theme => ({
    container: {
        fontSize: 22,
        marginBottom: theme.spacing.lg,
        textAlign: 'center'
    },
    interFont: { fontFamily: 'Inter_700Bold' },
    systemFont: { fontWeight: '700' }
}));
