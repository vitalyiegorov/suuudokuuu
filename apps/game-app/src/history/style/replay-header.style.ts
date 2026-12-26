import { StyleSheet } from 'react-native-unistyles';

export const ReplayHeaderStyles = StyleSheet.create(theme => ({
    container: {
        alignSelf: 'stretch',
        flexShrink: 0,
        gap: theme.spacing.sm
    },
    item: {
        flex: 1,
        gap: 3,
        minWidth: 0,
        paddingHorizontal: theme.spacing.xs
    },
    label: {
        fontSize: 10,
        letterSpacing: 0.5,
        lineHeight: 12
    },
    level: {
        flexShrink: 1,
        fontSize: 28,
        lineHeight: 34,
        marginBottom: 0,
        minWidth: 0,
        textAlign: 'start'
    },
    levelPressable: {
        flexShrink: 1,
        justifyContent: 'center',
        minHeight: 44,
        minWidth: 0,
        _web: {
            cursor: 'pointer',
            _hover: {
                opacity: 0.85
            }
        }
    },
    separator: {
        height: 26,
        marginHorizontal: 0
    },
    strip: {
        paddingHorizontal: 0,
        alignSelf: 'center',
        maxWidth: 480,
        paddingVertical: 0,
        width: '100%'
    },
    titleRow: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: theme.spacing.sm,
        minHeight: 44
    },
    value: {
        fontSize: 17,
        lineHeight: 20
    }
}));
