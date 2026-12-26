import { StyleSheet } from 'react-native-unistyles';

import { PageHorizontalPaddingConstant } from '../../../@generic/constants/page-horizontal-padding.constant';

const GlyphOverflowPadding = 8;

export const DailyScreenStyles = StyleSheet.create(theme => ({
    actionButton: {
        borderRadius: theme.radius.pill,
        minHeight: 56,
        width: '100%'
    },
    scrollContent: {
        alignItems: 'stretch',
        alignSelf: 'center',
        gap: theme.spacing.lg,
        maxWidth: theme.contentWidth.standard + PageHorizontalPaddingConstant * 2,
        paddingBottom: 28,
        paddingHorizontal: PageHorizontalPaddingConstant,
        width: '100%'
    },
    scrollView: {
        flex: 1,
        width: '100%'
    },
    title: {
        flexShrink: 1,
        fontSize: 32,
        letterSpacing: -0.7,
        lineHeight: 38,
        marginBottom: -GlyphOverflowPadding,
        marginTop: -GlyphOverflowPadding,
        minWidth: 0,
        paddingVertical: GlyphOverflowPadding,
        textAlign: 'start'
    },
    todayAction: {
        paddingBottom: theme.spacing.md,
        paddingHorizontal: theme.spacing.md
    },
    titleRow: {
        alignItems: 'flex-start',
        flexDirection: 'row',
        gap: theme.spacing.md,
        justifyContent: 'space-between',
        width: '100%'
    }
}));
