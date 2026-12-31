import { SafeAreaInsetsContext, useSafeAreaInsets } from "react-native-safe-area-context";

import { EdgeFade } from "@rnw-community/react-native-screen-chrome";

import { AppScreenChromeConfig } from "../constant/app-screen-chrome-config.constant.ts";

interface Props {
  readonly tabBarHeight: number;
}

export const TabBarFade = ({ tabBarHeight }: Props) => {
  const insets = useSafeAreaInsets();
  const fadeInsets = {
    ...insets,
    bottom: insets.bottom + tabBarHeight - AppScreenChromeConfig.bottomFadeHeight / 2,
  };

  return (
    <SafeAreaInsetsContext value={fadeInsets}>
      <EdgeFade position="bottom" />
    </SafeAreaInsetsContext>
  );
};
