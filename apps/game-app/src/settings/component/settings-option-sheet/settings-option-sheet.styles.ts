import { StyleSheet } from 'react-native-unistyles';

export const SettingsOptionSheetStyles = StyleSheet.create(theme => ({
    description: {
        fontSize: theme.typography.size.sm,
        lineHeight: 19,
        textAlign: 'start'
    },
    divider: {
        height: StyleSheet.hairlineWidth,
        marginHorizontal: 28
    },
    header: {
        gap: 6,
        paddingBottom: 16,
        paddingHorizontal: 28,
        paddingTop: 18,
        _web: {
            paddingEnd: 60
        }
    },
    group: {
        overflow: 'hidden',
        width: '100%'
    },
    item: {
        width: '100%'
    },
    list: {
        flex: 1,
        width: '100%'
    },
    listContent: {
        paddingBottom: 28,
        width: '100%'
    },
    title: {
        fontSize: 28,
        marginBottom: 0,
        textAlign: 'start'
    }
}));
