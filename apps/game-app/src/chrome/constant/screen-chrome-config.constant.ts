import { ContentWidthConstant } from '@suuudokuuu/theme';

import { SCREEN_CHROME_DEFAULT_CONFIG } from '@rnw-community/react-native-screen-chrome';

import { PageHorizontalPaddingConstant } from '../../@generic/constant/page-horizontal-padding.constant.ts';

export const AppScreenChromeWashAlpha = 0.85;

export const AppScreenChromeLayoutConfig = {
    contentHorizontalPadding: PageHorizontalPaddingConstant,
    contentMaxWidth: ContentWidthConstant.standard,
    headerTopInset: 10
};

export const AppScreenChromeConfig = {
    headerHeight: SCREEN_CHROME_DEFAULT_CONFIG.headerHeight + AppScreenChromeLayoutConfig.headerTopInset,
    intensity: 22,
    maxBlurIntensity: 22,
    topFadeHeight: 112,
    bottomFadeHeight: 96,
    headerBackdropHeight: 112,
    maskStops: {
        top: {
            0.125: { color: '#000000' },
            0.25: { color: '#000000' },
            0.375: { color: '#000000' },
            0.5: { color: '#000000' },
            0.625: { color: 'rgba(0,0,0,0.85)' },
            0.75: { color: 'rgba(0,0,0,0.5)' },
            0.875: { color: 'rgba(0,0,0,0.15)' }
        },
        bottom: {
            0.125: { color: 'rgba(0,0,0,0.15)' },
            0.25: { color: 'rgba(0,0,0,0.5)' },
            0.375: { color: 'rgba(0,0,0,0.85)' },
            0.5: { color: '#000000' },
            0.625: { color: '#000000' },
            0.75: { color: '#000000' },
            0.875: { color: '#000000' }
        }
    }
};

export const AppScreenChromeHeaderBackdropScrollAnimation = {
    opacityInputRange: [SCREEN_CHROME_DEFAULT_CONFIG.collapseStart, SCREEN_CHROME_DEFAULT_CONFIG.smallTitleStart]
} as const;

const AppScreenChromeTopFadeDistance = 24;

export const AppScreenChromeTopFadeScrollAnimation = {
    opacityInputRange: [0, AppScreenChromeTopFadeDistance]
} as const;
