import { ColorSchemaEnum } from "@suuudokuuu/progress";
import { use } from "react";

import { ScreenChromeProvider } from "@rnw-community/react-native-screen-chrome";

import { ThemeContext } from "../../theme/context/theme.context.ts";
import { AppScreenChromeConfig } from "../constant/app-screen-chrome-config.constant.ts";

import type {
  ScreenChromeColorScheme,
  ScreenChromeConfigOverridesInterface,
} from "@rnw-community/react-native-screen-chrome";
import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
}

export const ScreenChromeThemeProvider = ({ children }: Props) => {
  const { colorScheme, theme } = use(ThemeContext);

  const isDark = colorScheme === ColorSchemaEnum.Dark;
  const screenChromeColorScheme: ScreenChromeColorScheme = isDark ? "dark" : "light";
  const { background } = theme.colors;
  const veilColors = { [screenChromeColorScheme]: { solid: background, wash: background } };
  const screenChromeConfig: ScreenChromeConfigOverridesInterface = {
    ...AppScreenChromeConfig,
    colors: veilColors,
    fallbackColors: veilColors,
  };

  return (
    <ScreenChromeProvider
      colorScheme={screenChromeColorScheme}
      config={screenChromeConfig}
      syncNativeScrollOffset
    >
      {children}
    </ScreenChromeProvider>
  );
};
