import { ContentWidthConstant } from '@suuudokuuu/theme';
import { StyleSheet } from 'react-native';

import { PageHorizontalPaddingConstant } from '../../@generic/constant/page-horizontal-padding.constant.ts';

export const ChromeScrollPageStyles = StyleSheet.create({
    content: {
        alignItems: 'center',
        flex: 1,
        width: '100%'
    },
    footer: {
        paddingHorizontal: PageHorizontalPaddingConstant,
        paddingTop: 12
    },
    frame: {
        flex: 1
    },
    inlineContent: {
        justifyContent: 'center'
    },
    inlineFooter: {
        maxWidth: ContentWidthConstant.standard,
        paddingBottom: 32,
        paddingHorizontal: PageHorizontalPaddingConstant,
        paddingTop: 24,
        width: '100%'
    },
    inlineScrollView: {
        flexGrow: 0,
        flexShrink: 1,
        width: '100%'
    },
    scrollContent: {
        alignItems: 'center',
        flexGrow: 1,
        width: '100%'
    },
    scrollView: {
        flex: 1,
        width: '100%'
    }
});
