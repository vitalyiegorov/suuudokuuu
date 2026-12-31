import { use } from "react";
import { SafeAreaInsetsContext, useSafeAreaInsets } from "react-native-safe-area-context";

import { EdgeFade } from "@rnw-community/react-native-screen-chrome";

import { TabBarContentGapConstant } from "../constant/tab-bar-content-gap.constant.ts";
import { TabBarInsetContext } from "../context/tab-bar-inset.context.ts";

const RampHeight = 96;

export const TabBarFade = () => {
  const insets = useSafeAreaInsets();
  const tabBarTop = insets.bottom + use(TabBarInsetContext) - TabBarContentGapConstant;
  const fadeInsets = { ...insets, bottom: Math.max(0, tabBarTop - RampHeight / 2) };

  return (
    <SafeAreaInsetsContext value={fadeInsets}>
      <EdgeFade height={RampHeight} position="bottom" />
    </SafeAreaInsetsContext>
  );
};
