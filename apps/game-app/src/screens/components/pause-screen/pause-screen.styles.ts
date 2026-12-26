import { StyleSheet } from 'react-native-unistyles';

import { PageHorizontalPaddingConstant } from '../../../@generic/constants/page-horizontal-padding.constant.ts';

export const PauseScreenStyles = StyleSheet.create((theme, rt) => ({
    asideColumn: {
        gap: 14,
        width: '100%'
    },
    container: {
        flex: 1
    },
    content: {
        alignItems: 'stretch',
        alignSelf: 'center',
        flexDirection: 'column',
        flexGrow: 1,
        gap: 14,
        justifyContent: rt.screen.width > theme.contentWidth.standard ? 'center' : 'space-between',
        maxWidth: theme.contentWidth.standard,
        paddingHorizontal: PageHorizontalPaddingConstant,
        paddingTop: 16,
        width: '100%'
    },
    summaryColumn: {
        gap: 14,
        width: '100%'
    }
}));
