import { ContentWidthConstant } from '@suuudokuuu/ui/theme';

import { SCREEN_CHROME_DEFAULT_CONFIG } from '@rnw-community/react-native-screen-chrome';

import { PageHorizontalPaddingConstant } from './page-horizontal-padding.constant';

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
    topFadeHeight: 84,
    bottomFadeHeight: 96,
    headerBackdropHeight: 84,
    maskStops: {
        top: {
            0.125: { color: '#000000' },
            0.25: { color: '#000000' },
            0.375: { color: 'rgba(0,0,0,0.93)' },
            0.5: { color: 'rgba(0,0,0,0.75)' },
            0.625: { color: 'rgba(0,0,0,0.5)' },
            0.75: { color: 'rgba(0,0,0,0.25)' },
            0.875: { color: 'rgba(0,0,0,0.07)' }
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
