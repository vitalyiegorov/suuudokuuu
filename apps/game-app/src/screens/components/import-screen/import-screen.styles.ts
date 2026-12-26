import { StyleSheet } from 'react-native-unistyles';

import { ShortScreenHeightConstant } from '../../../@generic/constants/short-screen-height.constant.ts';

export const ImportScreenStyles = StyleSheet.create((theme, rt) => ({
    content: {
        alignItems: 'center',
        alignSelf: 'center',
        flexGrow: 1,
        justifyContent: 'center',
        maxWidth: '100%',
        paddingVertical: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.xs : theme.spacing.md
    },
    sourcesContent: { paddingBottom: theme.spacing.xxl * 2 },
    scroll: { flexGrow: 1, flexBasis: 0, flexShrink: 1, minHeight: 0 },
    statusSlot: {
        alignSelf: 'stretch',
        flexShrink: 0,
        gap: theme.spacing.xs,
        paddingTop: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.sm : theme.spacing.md
    }
}));
