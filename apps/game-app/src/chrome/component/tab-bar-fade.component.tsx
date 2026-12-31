import { useWindowDimensions } from "react-native";
import { SafeAreaInsetsContext, useSafeAreaInsets } from "react-native-safe-area-context";

import { EdgeFade } from "@rnw-community/react-native-screen-chrome";

import { CompactScreenHeightConstant } from "../../@generic/constant/compact-screen-height.constant.ts";
import { AppScreenChromeConfig } from "../constant/app-screen-chrome-config.constant.ts";

interface Props {
  readonly tabBarHeight: number;
}

export const TabBarFade = ({ tabBarHeight }: Props) => {
  const insets = useSafeAreaInsets();
  const isCompactScreen = useWindowDimensions().height < CompactScreenHeightConstant;
  const { bottomFadeHeight } = AppScreenChromeConfig;
  const fadeHeight = isCompactScreen ? bottomFadeHeight / 2 : bottomFadeHeight;
  const fadeInsets = {
    ...insets,
    bottom: insets.bottom + tabBarHeight - fadeHeight / 2,
  };

  return (
    <SafeAreaInsetsContext value={fadeInsets}>
      <EdgeFade height={fadeHeight} position="bottom" />
    </SafeAreaInsetsContext>
  );
};
