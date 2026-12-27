import { StyleSheet } from 'react-native-unistyles';

import { PageHorizontalPaddingConstant } from '../../@generic/constant/page-horizontal-padding.constant.ts';

export const ThemeEditorScreenStyles = StyleSheet.create(theme => ({
    scrollContent: { gap: 16, paddingVertical: 16 },
    nameInput: { borderRadius: 8, borderWidth: 1, fontSize: 16, paddingHorizontal: 12, paddingVertical: 10 },
    warning: { fontSize: 13 },
    buttonRow: { flexDirection: 'row', gap: 12 },
    button: { flex: 1 },
    footer: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: 12,
        maxWidth: theme.contentWidth.standard + PageHorizontalPaddingConstant * 2,
        paddingHorizontal: PageHorizontalPaddingConstant,
        paddingTop: 12
    }
}));
