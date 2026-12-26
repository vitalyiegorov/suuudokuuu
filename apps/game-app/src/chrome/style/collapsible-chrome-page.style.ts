import { StyleSheet } from 'react-native';

import { PageHorizontalPaddingConstant } from '../../@generic/constant/page-horizontal-padding.constant.ts';
import { AppScreenChromeLayoutConfig } from '../constant/screen-chrome-config.constant.ts';

const CollapsibleHeaderRowHorizontalPadding = 16;
const CollapsibleHeaderSlotWidth = 44;

export const CollapsibleChromePageCapWidth =
    AppScreenChromeLayoutConfig.contentMaxWidth + AppScreenChromeLayoutConfig.contentHorizontalPadding * 2;
const rowGutter = AppScreenChromeLayoutConfig.contentHorizontalPadding - CollapsibleHeaderRowHorizontalPadding;
const titleGutter = AppScreenChromeLayoutConfig.contentHorizontalPadding + CollapsibleHeaderSlotWidth;

export const CollapsibleChromePageStyles = StyleSheet.create({
    column: {
        maxWidth: CollapsibleChromePageCapWidth,
        paddingHorizontal: PageHorizontalPaddingConstant,
        width: '100%'
    },
    content: {
        flex: 1,
        width: '100%'
    },
    expandedTitleLayer: {
        alignItems: 'flex-start',
        paddingEnd: AppScreenChromeLayoutConfig.contentHorizontalPadding,
        paddingStart: titleGutter,
        paddingTop: AppScreenChromeLayoutConfig.headerTopInset
    },
    frame: {
        flex: 1
    },
    largeTitle: {
        fontSize: 31,
        marginBottom: 0,
        textAlign: 'start',
        transform: [{ translateY: 2 }]
    },
    persistentLayer: {
        paddingHorizontal: rowGutter,
        paddingTop: AppScreenChromeLayoutConfig.headerTopInset
    },
    scrollContent: {
        alignItems: 'center'
    },
    scrollView: {
        width: '100%'
    },
    smallTitle: {
        fontSize: 17,
        marginBottom: 0,
        transform: [{ translateY: 3 }]
    },
    staticRow: {
        gap: 14,
        paddingHorizontal: AppScreenChromeLayoutConfig.contentHorizontalPadding,
        paddingTop: AppScreenChromeLayoutConfig.headerTopInset
    },
    staticTitle: {
        alignItems: 'flex-start',
        flex: 1
    },
    tabRootExpandedTitleLayer: {
        paddingStart: AppScreenChromeLayoutConfig.contentHorizontalPadding
    },
    titleLayer: {
        paddingTop: AppScreenChromeLayoutConfig.headerTopInset
    }
});
