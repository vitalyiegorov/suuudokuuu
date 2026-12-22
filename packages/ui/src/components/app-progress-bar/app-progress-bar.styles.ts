import { StyleSheet } from 'react-native-unistyles';

export const AppProgressBarStyles = StyleSheet.create(theme => ({
    fill: {
        backgroundColor: theme.colors.inkText,
        borderRadius: theme.radius.pill,
        height: '100%'
    },
    remainder: {
        backgroundColor: theme.colors.inkText,
        height: '100%',
        opacity: 0.25
    },
    track: {
        height: 6,
        borderRadius: theme.radius.pill,
        flexDirection: 'row',
        overflow: 'hidden',
        width: '100%'
    }
}));
