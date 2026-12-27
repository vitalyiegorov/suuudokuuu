import { ColorSchemaEnum } from '@suuudokuuu/progress';
import { use } from 'react';

import { ScreenChromeProvider } from '@rnw-community/react-native-screen-chrome';

import { applyColorAlpha } from '../../@generic/util/apply-color-alpha.util.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { AppScreenChromeConfig } from '../constant/app-screen-chrome-config.constant.ts';
import { ScreenChromeWashAlphaContext } from '../context/screen-chrome-wash-alpha.context.ts';

import type { ScreenChromeColorScheme, ScreenChromeConfigOverridesInterface } from '@rnw-community/react-native-screen-chrome';
import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
}

const FallbackVeilAlpha = 0.92;

export const ScreenChromeThemeProvider = ({ children }: Props) => {
    const { colorScheme, theme } = use(ThemeContext);
    const washAlpha = use(ScreenChromeWashAlphaContext);

    const isDark = colorScheme === ColorSchemaEnum.Dark;
    const screenChromeColorScheme: ScreenChromeColorScheme = isDark ? 'dark' : 'light';
    const veilColor = applyColorAlpha(theme.colors.background, washAlpha);
    const fallbackVeilColor = applyColorAlpha(theme.colors.background, Math.max(FallbackVeilAlpha, washAlpha));
    const screenChromeConfig: ScreenChromeConfigOverridesInterface = {
        ...AppScreenChromeConfig,
        colors: {
            [screenChromeColorScheme]: { solid: veilColor, wash: veilColor }
        },
        fallbackColors: {
            [screenChromeColorScheme]: { solid: fallbackVeilColor, wash: fallbackVeilColor }
        }
    };

    return (
        <ScreenChromeProvider colorScheme={screenChromeColorScheme} config={screenChromeConfig} syncNativeScrollOffset>
            {children}
        </ScreenChromeProvider>
    );
};
