import { StyleSheet } from 'react-native-unistyles';

export const SettingsAppFooterStyles = StyleSheet.create(theme => ({
    action: {
        alignItems: 'center',
        backgroundColor: theme.colors.surface.subtle,
        borderColor: theme.colors.surface.border,
        borderCurve: 'continuous',
        borderRadius: theme.radius.pill,
        borderWidth: 1,
        minHeight: 38,
        paddingHorizontal: 16,
        paddingVertical: 9,
        _web: {
            cursor: 'pointer',
            _hover: {
                opacity: 0.85
            }
        }
    },
    actionText: {
        fontSize: 13,
        fontWeight: '800',
        lineHeight: 17
    },
    actions: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 10,
        justifyContent: 'center',
        width: '100%'
    },
    container: {
        alignItems: 'center',
        gap: 18,
        paddingBottom: 6,
        paddingTop: 2,
        width: '100%'
    },
    supportButton: {
        alignItems: 'center',
        backgroundColor: theme.colors.surface.raised,
        borderColor: theme.colors.surface.border,
        borderCurve: 'continuous',
        borderRadius: 22,
        borderWidth: 1,
        flexDirection: 'row',
        justifyContent: 'space-between',
        minHeight: 66,
        paddingHorizontal: theme.spacing.lg,
        paddingVertical: 14,
        width: '100%',
        _web: {
            cursor: 'pointer',
            _hover: {
                opacity: 0.85
            }
        }
    },
    supportText: {
        flex: 1,
        fontSize: theme.typography.size.lg,
        fontWeight: '900',
        lineHeight: 25,
        textAlign: 'start'
    },
    version: {
        fontSize: theme.typography.size.md,
        fontWeight: '900',
        lineHeight: 21,
        textAlign: 'center'
    }
}));
