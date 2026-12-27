import { ContentWidthConstant } from '@suuudokuuu/theme';
import { StyleSheet } from 'react-native';

import { PageHorizontalPaddingConstant } from '../../@generic/constant/page-horizontal-padding.constant.ts';

export const ChallengeAcceptScreenStyles = StyleSheet.create({
    content: {
        alignItems: 'stretch',
        flexGrow: 1,
        justifyContent: 'center',
        maxWidth: ContentWidthConstant.standard,
        paddingHorizontal: PageHorizontalPaddingConstant,
        paddingTop: 16,
        width: '100%'
    },
    medallion: {
        alignItems: 'center',
        alignSelf: 'center',
        borderRadius: 22,
        height: 72,
        justifyContent: 'center',
        marginBottom: 12,
        width: 72
    },
    timelineWrap: {
        marginTop: 16,
        width: '100%'
    },
    title: {
        fontSize: 30,
        letterSpacing: -0.8,
        marginBottom: 0
    }
});
