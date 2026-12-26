import { StyleSheet } from 'react-native-unistyles';

import { ShortScreenHeightConstant } from '../../../../@generic/constants/short-screen-height.constant.ts';
import { ImportCompactPressHeightConstant } from '../constants/import-compact-press-height.constant.ts';
import { ImportRegularPressHeightConstant } from '../constants/import-regular-press-height.constant.ts';

export const ImportDockStyles = StyleSheet.create((theme, rt) => ({
    dock: {
        alignSelf: 'center',
        flexShrink: 0,
        gap: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.sm : theme.spacing.md,
        maxWidth: '100%',
        paddingBottom: rt.insets.bottom + (rt.screen.height < ShortScreenHeightConstant ? theme.spacing.sm : theme.spacing.md)
    },
    playButton: {
        minHeight: rt.screen.height < ShortScreenHeightConstant ? ImportCompactPressHeightConstant : ImportRegularPressHeightConstant,
        paddingVertical: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.sm : theme.spacing.md
    },
    buttonText: { _web: { lineHeight: 'normal' } },
    disabledButton: { opacity: 0.42 }
}));
