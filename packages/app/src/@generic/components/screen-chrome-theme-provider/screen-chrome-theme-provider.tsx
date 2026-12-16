import { ColorSchemaEnum } from '@suuudokuuu/progress';
import { use } from 'react';

import { ScreenChromeProvider } from '@rnw-community/react-native-screen-chrome';

import { ThemeContext } from '../../../theme/context/theme.context';
import { AppScreenChromeConfig, AppScreenChromeSolidAlpha } from '../../constants/screen-chrome-config.constant';
import { applyColorAlpha } from '../../utils/apply-color-alpha.util';

import { ScreenChromeWashAlphaContext } from './context/screen-chrome-wash-alpha.context';

import type { ScreenChromeColorScheme, ScreenChromeConfigOverridesInterface } from '@rnw-community/react-native-screen-chrome';
import type { ReactNode } from 'react';

interface Props {
    readonly children: ReactNode;
    readonly washAlpha?: number;
}

const LightSolidAlpha = 0.52;
const DarkFallbackSolidAlpha = 0.88;
const LightFallbackSolidAlpha = 0.92;
const DarkFallbackWashAlpha = 0.16;
const LightFallbackWashAlpha = 0.18;

export const ScreenChromeThemeProvider = ({ children, washAlpha }: Props) => {
    const { colorScheme, theme } = use(ThemeContext);
    const inheritedWashAlpha = use(ScreenChromeWashAlphaContext);

    const isDark = colorScheme === ColorSchemaEnum.Dark;
    const resolvedWashAlpha = washAlpha ?? inheritedWashAlpha;
    const screenChromeColorScheme: ScreenChromeColorScheme = isDark ? 'dark' : 'light';
    const solidAlpha = isDark ? AppScreenChromeSolidAlpha : LightSolidAlpha;
    const fallbackSolidAlpha = isDark ? DarkFallbackSolidAlpha : LightFallbackSolidAlpha;
    const fallbackWashAlpha = isDark ? DarkFallbackWashAlpha : LightFallbackWashAlpha;
    const screenChromeConfig: ScreenChromeConfigOverridesInterface = {
        ...AppScreenChromeConfig,
        colors: {
            [screenChromeColorScheme]: {
                solid: applyColorAlpha(theme.colors.background, Math.max(solidAlpha, resolvedWashAlpha)),
                wash: applyColorAlpha(theme.colors.background, resolvedWashAlpha)
            }
        },
        fallbackColors: {
            [screenChromeColorScheme]: {
                solid: applyColorAlpha(theme.colors.background, Math.max(fallbackSolidAlpha, resolvedWashAlpha)),
                wash: applyColorAlpha(theme.colors.background, Math.max(fallbackWashAlpha, resolvedWashAlpha))
            }
        }
    };

    return (
        <ScreenChromeProvider colorScheme={screenChromeColorScheme} config={screenChromeConfig} syncNativeScrollOffset>
            {children}
        </ScreenChromeProvider>
    );
};
