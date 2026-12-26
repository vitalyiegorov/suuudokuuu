import * as Effect from 'effect/Effect';
import { FontDisplay, useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { Platform } from 'react-native';
import { enableFreeze, enableScreens } from 'react-native-screens';

import { isDefined } from '@rnw-community/shared';

import inter500Medium from '../../assets/fonts/Inter_500Medium.ttf';
import inter700Bold from '../../assets/fonts/Inter_700Bold.ttf';
import { AppI18nProvider } from '../@generic/components/app-i18n-provider/app-i18n-provider.tsx';
import { RootProviders } from '../@generic/components/root-providers/root-providers.tsx';
import { applyGameControlsInteractions } from '../@generic/utils/apply-game-controls-interactions.ts';
import { logErrorCause } from '../@generic/utils/log-error-cause.util.ts';
import { preloadAppScreens } from '../@generic/utils/preload-app-screens.util.ts';
import { WinConfettiProvider } from '../confetti/components/win-confetti-provider/win-confetti-provider.tsx';
import { GameProvider } from '../game/components/game-provider/game-provider.tsx';
import { ThemeProvider } from '../theme/components/theme-provider/theme-provider.tsx';

if (Platform.OS !== 'web') {
    enableScreens();
    enableFreeze();
}
applyGameControlsInteractions();
preloadAppScreens();

Effect.runFork(Effect.promise(() => SplashScreen.preventAutoHideAsync()).pipe(Effect.catchCause(logErrorCause)));

const stackOptions = { headerShown: false, gestureEnabled: true };
const gameOptions = { gestureEnabled: false };
const webSheetOptions = {
    animation: 'fade' as const,
    contentStyle: { backgroundColor: 'transparent' },
    gestureEnabled: false,
    presentation: 'transparentModal' as const
};
const nativeSheetOptions = { presentation: 'formSheet' as const, sheetCornerRadius: 24, sheetGrabberVisible: true };
const modalSheetOptions = Platform.OS === 'web' ? webSheetOptions : nativeSheetOptions;

export default function RootLayout() {
    const [loaded, error] = useFonts({
        Inter_500Medium: { display: FontDisplay.SWAP, uri: inter500Medium },
        Inter_700Bold: { display: FontDisplay.SWAP, uri: inter700Bold }
    });
    const areFontsReady = loaded || isDefined(error) || Platform.OS === 'web';

    if (!areFontsReady) {
        return null;
    }

    return (
        <RootProviders>
            <ThemeProvider>
                <AppI18nProvider>
                    <GameProvider>
                        <WinConfettiProvider>
                            <Stack screenOptions={stackOptions}>
                                <Stack.Screen dangerouslySingular name="game" options={gameOptions} />
                                <Stack.Screen name="settings/[setting]" options={modalSheetOptions} />
                                <Stack.Screen name="rating-explainer/[rating]" options={modalSheetOptions} />
                                <Stack.Screen name="import" options={modalSheetOptions} />
                            </Stack>
                        </WinConfettiProvider>
                    </GameProvider>
                </AppI18nProvider>
            </ThemeProvider>
        </RootProviders>
    );
}
