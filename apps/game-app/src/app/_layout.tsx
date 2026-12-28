import * as Effect from "effect/Effect";
import { FontDisplay, useFonts } from "expo-font";
import * as SplashScreen from "expo-splash-screen";
import { Platform } from "react-native";
import { enableFreeze, enableScreens } from "react-native-screens";

import { isDefined } from "@rnw-community/shared";

import inter500Medium from "../../assets/fonts/Inter_500Medium.ttf";
import inter700Bold from "../../assets/fonts/Inter_700Bold.ttf";
import { logErrorCause } from "../@generic/util/log-error-cause.util.ts";
import { GameProvider } from "../game/component/game-provider.component.tsx";
import { WinConfettiProvider } from "../play/component/win-confetti-provider.component.tsx";
import { AppI18nProvider } from "../shell/component/app-i18n-provider.component.tsx";
import { RootProviders } from "../shell/component/root-providers.component.tsx";
import { RootStack } from "../shell/component/root-stack.component.tsx";
import { SplashScreenError } from "../shell/error/splash-screen.error.ts";
import { applyGameControlsInteractions } from "../shell/util/apply-game-controls-interactions.util.ts";
import { preloadAppScreens } from "../shell/util/preload-app-screens.util.ts";
import { ThemeProvider } from "../theme/component/theme-provider.component.tsx";

if (Platform.OS !== "web") {
  enableScreens();
  enableFreeze();
}
applyGameControlsInteractions();
preloadAppScreens();

Effect.runFork(
  Effect.tryPromise({
    try: () => SplashScreen.preventAutoHideAsync(),
    catch: (cause) => SplashScreenError.make({ cause }),
  }).pipe(Effect.catchCause(logErrorCause)),
);

export default function RootLayout() {
  const [loaded, error] = useFonts({
    Inter_500Medium: { display: FontDisplay.SWAP, uri: inter500Medium },
    Inter_700Bold: { display: FontDisplay.SWAP, uri: inter700Bold },
  });
  const areFontsReady = loaded || isDefined(error) || Platform.OS === "web";

  if (!areFontsReady) {
    return null;
  }

  return (
    <RootProviders>
      <ThemeProvider>
        <AppI18nProvider>
          <GameProvider>
            <WinConfettiProvider>
              <RootStack />
            </WinConfettiProvider>
          </GameProvider>
        </AppI18nProvider>
      </ThemeProvider>
    </RootProviders>
  );
}
