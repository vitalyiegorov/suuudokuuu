import { StyleSheet } from 'react-native-unistyles';

import { PageHorizontalPaddingConstant } from '../../../@generic/constants/page-horizontal-padding.constant';
import { ShortScreenHeightConstant } from '../../../@generic/constants/short-screen-height.constant';

import { HomeScreenContentStackCompactGap, HomeScreenSetupSectionGap } from './constant/home-screen.constant';

const NarrowScreenWidth = 375;
const OptionDescriptionFontSize = 12;
const OptionDescriptionNarrowFontSize = 11;

const HomeScreenStaticStyles = {
    bestRun: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: 14,
        justifyContent: 'space-between',
        paddingVertical: 8,
        width: '100%'
    },
    bestRunLabel: {
        flex: 1,
        fontSize: 14,
        fontWeight: '700',
        textAlign: 'start'
    },
    bestRunLink: {
        width: '100%',
        _web: {
            cursor: 'pointer',
            _hover: {
                opacity: 0.85
            }
        }
    },
    bestRunMetric: {
        alignItems: 'flex-end',
        minWidth: 66
    },
    bestRunMetrics: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: 20
    },
    content: {
        alignItems: 'stretch'
    },
    continueContent: {
        alignItems: 'center',
        bottom: 0,
        flexDirection: 'row',
        gap: 12,
        left: 0,
        paddingHorizontal: 14,
        position: 'absolute',
        right: 0,
        top: 0
    },
    continueCopy: {
        alignItems: 'center',
        flex: 1,
        flexDirection: 'row',
        gap: 12,
        minWidth: 0
    },
    continueElapsed: {
        fontSize: 15,
        fontWeight: '800',
        lineHeight: 19,
        textAlign: 'start'
    },
    continueIcon: {
        alignItems: 'center',
        borderRadius: 24,
        height: 40,
        justifyContent: 'center',
        width: 40
    },
    continueProgressText: {
        fontSize: 18,
        fontWeight: '800',
        lineHeight: 23,
        textAlign: 'end'
    },
    continueRow: {
        borderRadius: 23,
        height: 56,
        overflow: 'hidden',
        width: '100%',
        _web: {
            cursor: 'pointer',
            _hover: {
                opacity: 0.85
            }
        }
    },
    continueTitle: {
        flexShrink: 1,
        fontSize: 18,
        fontWeight: '800',
        lineHeight: 23,
        textAlign: 'start'
    },
    fieldGroup: {
        gap: 9,
        width: '100%'
    },
    fieldLabel: {
        fontSize: 14,
        fontWeight: '700',
        textAlign: 'start'
    },
    hero: {
        alignItems: 'center',
        flexDirection: 'row',
        gap: 14,
        justifyContent: 'space-between',
        width: '100%'
    },
    historyValue: {
        fontSize: 19,
        fontWeight: '800',
        textAlign: 'end'
    },
    hintText: {
        fontSize: 13,
        lineHeight: 18,
        textAlign: 'start'
    },
    importLink: {
        alignItems: 'center',
        minHeight: 44,
        justifyContent: 'center',
        paddingHorizontal: 16,
        _web: {
            cursor: 'pointer',
            _hover: {
                opacity: 0.85
            }
        }
    },
    importLinkText: {
        fontSize: 15,
        fontWeight: '700',
        textAlign: 'center'
    },
    mistakeGrid: {
        flexDirection: 'row',
        gap: 8,
        width: '100%'
    },
    mistakeOptionCard: {
        flex: 1
    },
    optionTitle: {
        fontSize: 16,
        fontWeight: '700',
        textAlign: 'start'
    },
    playActions: {
        alignItems: 'center',
        gap: 4,
        paddingTop: 8,
        width: '100%'
    },
    primaryButton: {
        alignSelf: 'center',
        borderRadius: 999,
        maxWidth: '100%',
        minHeight: 64,
        paddingHorizontal: 24,
        paddingVertical: 8,
        width: '100%'
    },
    scrollView: {
        flex: 1,
        width: '100%'
    },
    statsStrip: {
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%'
    },
    startButtonContent: {
        alignItems: 'center',
        gap: 2,
        justifyContent: 'center',
        width: '100%'
    },
    startButtonSubtitle: {
        fontSize: 13,
        fontWeight: '700',
        lineHeight: 17,
        opacity: 0.72,
        textAlign: 'center'
    },
    startButtonTitle: {
        fontSize: 20,
        fontWeight: '800',
        lineHeight: 24,
        textAlign: 'center'
    },
    title: {
        flexShrink: 1,
        fontSize: 30,
        lineHeight: 36,
        marginBottom: 0,
        minWidth: 0,
        textAlign: 'start'
    }
} as const;

export const HomeScreenStyles = StyleSheet.create((theme, rt) => ({
    ...HomeScreenStaticStyles,
    contentStack: {
        alignItems: 'stretch',
        flexDirection: 'column',
        gap: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.md : HomeScreenContentStackCompactGap,
        width: '100%'
    },
    masthead: {
        gap: 16,
        width: '100%'
    },
    intentContentStack: {
        gap: 20
    },
    optionCard: {
        borderCurve: 'continuous',
        borderRadius: 18,
        borderWidth: 1,
        gap: 3,
        minHeight: 64,
        paddingHorizontal: rt.screen.width < NarrowScreenWidth ? theme.spacing.sm : theme.spacing.md,
        paddingVertical: 11,
        _web: {
            cursor: 'pointer',
            _hover: {
                opacity: 0.85
            }
        }
    },
    optionDescription: {
        fontSize: rt.screen.width < NarrowScreenWidth ? OptionDescriptionNarrowFontSize : OptionDescriptionFontSize,
        lineHeight: 16,
        textAlign: 'start'
    },
    scrollContent: {
        alignItems: 'center',
        alignSelf: 'center',
        maxWidth: theme.contentWidth.standard + PageHorizontalPaddingConstant * 2,
        paddingBottom: 28,
        paddingHorizontal: PageHorizontalPaddingConstant,
        width: '100%'
    },
    setupSection: {
        gap: rt.screen.height < ShortScreenHeightConstant ? theme.spacing.sm : HomeScreenSetupSectionGap,
        width: '100%'
    }
}));
