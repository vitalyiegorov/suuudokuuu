import { ContentWidthConstant } from '@suuudokuuu/theme';
import { StyleSheet } from 'react-native';

import { PageHorizontalPaddingConstant } from '../../@generic/constant/page-horizontal-padding.constant.ts';

export const ChallengeResultScreenStyles = StyleSheet.create({
    content: {
        alignItems: 'stretch',
        flexGrow: 1,
        gap: 20,
        maxWidth: ContentWidthConstant.standard,
        paddingHorizontal: PageHorizontalPaddingConstant,
        paddingTop: 16,
        width: '100%'
    }
});
