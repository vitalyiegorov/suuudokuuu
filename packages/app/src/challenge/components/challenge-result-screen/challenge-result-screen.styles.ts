import { ContentWidthConstant } from '@suuudokuuu/ui/theme';
import { StyleSheet } from 'react-native';

import { PageHorizontalPaddingConstant } from '../../../@generic/constants/page-horizontal-padding.constant';

export const ChallengeResultScreenStyles = StyleSheet.create({
    content: {
        alignItems: 'stretch',
        flexGrow: 1,
        gap: 20,
        maxWidth: ContentWidthConstant.standard,
        paddingHorizontal: PageHorizontalPaddingConstant,
        paddingTop: 16,
        width: '100%'
    },
    pill: {
        alignItems: 'center',
        alignSelf: 'center',
        borderRadius: 999,
        maxWidth: '100%',
        paddingHorizontal: 14,
        paddingVertical: 7
    },
    pillText: {
        fontFamily: 'Inter_500Medium',
        fontSize: 12.5,
        textAlign: 'center'
    },
    title: {
        fontSize: 30,
        letterSpacing: -0.8,
        marginBottom: -12
    }
});
