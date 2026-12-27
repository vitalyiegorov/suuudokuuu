import { StyleSheet } from 'react-native-unistyles';

import { PageHorizontalPaddingConstant } from '../../../@generic/constants/page-horizontal-padding.constant.ts';

export const ThemesScreenStyles = StyleSheet.create(theme => ({
    footer: {
        maxWidth: theme.contentWidth.standard + PageHorizontalPaddingConstant * 2,
        paddingHorizontal: PageHorizontalPaddingConstant,
        paddingTop: 12
    },
    scrollContent: { gap: 16, paddingVertical: 16 }
}));
