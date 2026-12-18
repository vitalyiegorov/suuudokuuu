import { ContentWidthConstant } from '@suuudokuuu/ui/theme';

import { SCREEN_CHROME_DEFAULT_CONFIG } from '@rnw-community/react-native-screen-chrome';

import { PageHorizontalPaddingConstant } from './page-horizontal-padding.constant';

export const AppScreenChromeWashAlpha = 0.08;

export const AppScreenChromeSolidAlpha = 0.56;

export const AppScreenChromeLayoutConfig = {
    contentHorizontalPadding: PageHorizontalPaddingConstant,
    contentMaxWidth: ContentWidthConstant.standard,
    headerTopInset: 10
};

export const AppScreenChromeConfig = {
    headerHeight: SCREEN_CHROME_DEFAULT_CONFIG.headerHeight + AppScreenChromeLayoutConfig.headerTopInset,
    intensity: 40,
    maxBlurIntensity: 44,
    topFadeHeight: 84,
    bottomFadeHeight: 96,
    headerBackdropHeight: 84
};

export const AppScreenChromeHeaderBackdropScrollAnimation = {
    opacityInputRange: [SCREEN_CHROME_DEFAULT_CONFIG.collapseStart, SCREEN_CHROME_DEFAULT_CONFIG.smallTitleStart]
} as const;

const AppScreenChromeTopFadeDistance = 24;

export const AppScreenChromeTopFadeScrollAnimation = {
    opacityInputRange: [0, AppScreenChromeTopFadeDistance]
} as const;
