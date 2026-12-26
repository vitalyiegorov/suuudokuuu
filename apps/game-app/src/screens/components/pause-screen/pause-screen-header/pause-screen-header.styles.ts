import { StyleSheet } from 'react-native-unistyles';

import { ShortScreenHeightConstant } from '../../../../@generic/constants/short-screen-height.constant.ts';

export const PauseScreenHeaderStyles = StyleSheet.create((theme, rt) => ({
    chip: {
        alignItems: 'center',
        alignSelf: 'center',
        borderRadius: theme.radius.pill,
        maxWidth: '100%',
        paddingHorizontal: 14,
        paddingVertical: 7
    },
    chipText: {
        fontSize: 12.5,
        fontWeight: '700',
        textAlign: 'center'
    },
    header: {
        alignItems: 'center',
        gap: theme.spacing.md,
        width: '100%'
    },
    medallion: {
        alignItems: 'center',
        borderCurve: 'continuous',
        borderRadius: 22,
        display: rt.screen.height < ShortScreenHeightConstant ? 'none' : 'flex',
        height: 72,
        justifyContent: 'center',
        width: 72
    },
    title: {
        fontSize: 30,
        letterSpacing: -0.8,
        marginBottom: 0
    }
}));
