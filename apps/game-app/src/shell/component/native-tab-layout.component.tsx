import { useLingui } from "@lingui/react/macro";
import { NativeTabs } from "expo-router/unstable-native-tabs";
import { use } from "react";

import { TabBarContentGapConstant } from "../../chrome/constant/tab-bar-content-gap.constant.ts";
import { TabBarInsetContext } from "../../chrome/context/tab-bar-inset.context.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { MainTabLayoutSelectorsEnum } from "../enum/main-tab-layout-selectors.enum.ts";

const PlayIcon = { default: "play", selected: "play.fill" } as const;
const DailyIcon = { default: "calendar", selected: "calendar.circle.fill" } as const;
const StatsIcon = { default: "chart.bar", selected: "chart.bar.fill" } as const;
const SettingsIcon = { default: "gearshape", selected: "gearshape.fill" } as const;

export const NativeTabLayout = () => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);
  const labelStyle = { color: theme.colors.text.hint };

  return (
    <TabBarInsetContext value={TabBarContentGapConstant}>
      <NativeTabs
        backgroundColor={theme.colors.background}
        blurEffect="systemChromeMaterial"
        disableTransparentOnScrollEdge
        iconColor={theme.colors.text.hint}
        labelStyle={labelStyle}
        minimizeBehavior="never"
        tintColor={theme.colors.text.primary}
      >
        <NativeTabs.Trigger
          disableAutomaticContentInsets
          name="index"
          testID={MainTabLayoutSelectorsEnum.Play}
        >
          <NativeTabs.Trigger.Label>{t`Play`}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon md="play_arrow" sf={PlayIcon} />
        </NativeTabs.Trigger>

        <NativeTabs.Trigger
          disableAutomaticContentInsets
          name="daily"
          testID={MainTabLayoutSelectorsEnum.Daily}
        >
          <NativeTabs.Trigger.Label>{t`Daily`}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon md="event" sf={DailyIcon} />
        </NativeTabs.Trigger>

        <NativeTabs.Trigger
          disableAutomaticContentInsets
          name="history"
          testID={MainTabLayoutSelectorsEnum.Stats}
        >
          <NativeTabs.Trigger.Label>{t`Stats`}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon md="bar_chart" sf={StatsIcon} />
        </NativeTabs.Trigger>

        <NativeTabs.Trigger
          disableAutomaticContentInsets
          name="settings"
          testID={MainTabLayoutSelectorsEnum.Settings}
        >
          <NativeTabs.Trigger.Label>{t`Settings`}</NativeTabs.Trigger.Label>
          <NativeTabs.Trigger.Icon md="settings" sf={SettingsIcon} />
        </NativeTabs.Trigger>
      </NativeTabs>
    </TabBarInsetContext>
  );
};
