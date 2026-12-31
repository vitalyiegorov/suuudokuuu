import { SafeAreaInsetsContext, useSafeAreaInsets } from "react-native-safe-area-context";

import { EdgeFade } from "@rnw-community/react-native-screen-chrome";

import { AppScreenChromeConfig } from "../constant/app-screen-chrome-config.constant.ts";

interface Props {
  readonly tabBarHeight: number;
}

export const TabBarFade = ({ tabBarHeight }: Props) => {
  const insets = useSafeAreaInsets();
  const { bottomFadeHeight } = AppScreenChromeConfig;
  const fadeTop = insets.bottom + tabBarHeight + bottomFadeHeight / 2;
  const height = Math.min(bottomFadeHeight, fadeTop);
  const fadeInsets = { ...insets, bottom: fadeTop - height };

  return (
    <SafeAreaInsetsContext value={fadeInsets}>
      <EdgeFade height={height} position="bottom" />
    </SafeAreaInsetsContext>
  );
};
