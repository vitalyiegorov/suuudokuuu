import { Platform } from "react-native";

import { EdgeFade } from "@rnw-community/react-native-screen-chrome";

import { ScreenChromeWashAlphaContext } from "../context/screen-chrome-wash-alpha.context.ts";

import { ScreenChromeThemeProvider } from "./screen-chrome-theme-provider.component.tsx";

const TabBarFadeHeight = Platform.select({ ios: 44, web: 104, default: 124 });

export const TabBarFade = () => (
  <ScreenChromeWashAlphaContext value={1}>
    <ScreenChromeThemeProvider>
      <EdgeFade height={TabBarFadeHeight} position="bottom" />
    </ScreenChromeThemeProvider>
  </ScreenChromeWashAlphaContext>
);
