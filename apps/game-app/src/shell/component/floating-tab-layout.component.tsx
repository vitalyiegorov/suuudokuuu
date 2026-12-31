import { useLingui } from "@lingui/react/macro";
import { Tabs } from "expo-router";
import { useNavigationState } from "expo-router/react-navigation";
import CalendarDays from "lucide-react-native/icons/calendar-days";
import BarChart3 from "lucide-react-native/icons/chart-column";
import Play from "lucide-react-native/icons/play";
import Settings from "lucide-react-native/icons/settings";
import { Activity } from "react";
import { Platform } from "react-native";

import { TabBarContentGapConstant } from "../../chrome/constant/tab-bar-content-gap.constant.ts";
import { TabBarInsetContext } from "../../chrome/context/tab-bar-inset.context.ts";
import { FloatingTabBarConstant } from "../constant/floating-tab-bar.constant.ts";
import { MainTabLayoutSelectorsEnum } from "../enum/main-tab-layout-selectors.enum.ts";

import { FloatingTabBar } from "./floating-tab-bar.component.tsx";

import type { BottomTabBarProps } from "expo-router/tabs";
import type { ReactElement } from "react";
import type { ColorValue } from "react-native";

const FloatingTabBarOccupiedHeight =
  FloatingTabBarConstant.itemHeight +
  FloatingTabBarConstant.rowPadding * 2 +
  FloatingTabBarConstant.bottomMargin +
  TabBarContentGapConstant;

interface TabBarIconInput {
  readonly color: ColorValue;
  readonly size: number;
}

const screenOptions = { headerShown: false, tabBarHideOnKeyboard: true };
const hiddenTabOptions = { href: null };
const isWeb = Platform.OS === "web";
const boardRoutes = new Set<string>(["game", "winner", "loser", "challenge-won", "challenge-lost"]);
const renderTabBar = (props: BottomTabBarProps) => <FloatingTabBar {...props} />;

export const FloatingTabLayout = () => {
  const { t } = useLingui();
  const isBoardOpen = useNavigationState(({ routes }) =>
    routes.some(({ name }) => boardRoutes.has(name)),
  );

  const playOptions = {
    tabBarIcon: (props: TabBarIconInput) => <Play color={String(props.color)} size={props.size} />,
    tabBarButtonTestID: MainTabLayoutSelectorsEnum.Play,
    title: t`Play`,
  };
  const dailyOptions = {
    tabBarIcon: (props: TabBarIconInput) => (
      <CalendarDays color={String(props.color)} size={props.size} />
    ),
    tabBarButtonTestID: MainTabLayoutSelectorsEnum.Daily,
    title: t`Daily`,
  };
  const statsOptions = {
    tabBarIcon: (props: TabBarIconInput) => (
      <BarChart3 color={String(props.color)} size={props.size} />
    ),
    tabBarButtonTestID: MainTabLayoutSelectorsEnum.Stats,
    title: t`Stats`,
  };
  const settingsOptions = {
    tabBarIcon: (props: TabBarIconInput) => (
      <Settings color={String(props.color)} size={props.size} />
    ),
    tabBarButtonTestID: MainTabLayoutSelectorsEnum.Settings,
    title: t`Settings`,
  };

  const indexTabOptions = isWeb ? hiddenTabOptions : playOptions;
  const playTabOptions = isWeb ? playOptions : hiddenTabOptions;
  const tabMode = isWeb && isBoardOpen ? "hidden" : "visible";
  const renderTab = ({ children }: { readonly children: ReactElement }) => (
    <Activity mode={tabMode}>{children}</Activity>
  );

  return (
    <TabBarInsetContext value={FloatingTabBarOccupiedHeight}>
      <Tabs
        backBehavior="none"
        screenLayout={renderTab}
        screenOptions={screenOptions}
        tabBar={renderTabBar}
      >
        <Tabs.Screen name="index" options={indexTabOptions} />
        <Tabs.Screen name="play" options={playTabOptions} />
        <Tabs.Screen name="daily" options={dailyOptions} />
        <Tabs.Screen name="history" options={statsOptions} />
        <Tabs.Screen name="settings" options={settingsOptions} />
      </Tabs>
    </TabBarInsetContext>
  );
};
