import { useLingui } from '@lingui/react/macro';
import { Tabs } from 'expo-router';
import CalendarDays from 'lucide-react-native/icons/calendar-days';
import BarChart3 from 'lucide-react-native/icons/chart-column';
import Play from 'lucide-react-native/icons/play';
import Settings from 'lucide-react-native/icons/settings';
import { Platform } from 'react-native';

import { FloatingTabBarOccupiedHeight } from '../floating-tab-bar/constant/floating-tab-bar.constant.ts';
import { FloatingTabBar } from '../floating-tab-bar/floating-tab-bar.tsx';
import { TabBarInsetContext } from '../main-tab-layout/context/tab-bar-inset.context.ts';
import { MainTabSelectors } from '../main-tab-layout/main-tab-layout.selectors.ts';

import type { BottomTabBarProps } from 'expo-router/tabs';
import type { ColorValue } from 'react-native';

interface TabBarIconInput {
    readonly color: ColorValue;
    readonly size: number;
}

const screenOptions = { headerShown: false, tabBarHideOnKeyboard: true };
const hiddenTabOptions = { href: null };
const isWeb = Platform.OS === 'web';
const renderTabBar = (props: BottomTabBarProps) => <FloatingTabBar {...props} />;

export const FloatingTabLayout = () => {
    const { t } = useLingui();

    const playOptions = {
        tabBarIcon: (props: TabBarIconInput) => <Play color={String(props.color)} size={props.size} />,
        tabBarButtonTestID: MainTabSelectors.Play,
        title: t`Play`
    };
    const dailyOptions = {
        tabBarIcon: (props: TabBarIconInput) => <CalendarDays color={String(props.color)} size={props.size} />,
        tabBarButtonTestID: MainTabSelectors.Daily,
        title: t`Daily`
    };
    const statsOptions = {
        tabBarIcon: (props: TabBarIconInput) => <BarChart3 color={String(props.color)} size={props.size} />,
        tabBarButtonTestID: MainTabSelectors.Stats,
        title: t`Stats`
    };
    const settingsOptions = {
        tabBarIcon: (props: TabBarIconInput) => <Settings color={String(props.color)} size={props.size} />,
        tabBarButtonTestID: MainTabSelectors.Settings,
        title: t`Settings`
    };

    const indexTabOptions = isWeb ? hiddenTabOptions : playOptions;
    const playTabOptions = isWeb ? playOptions : hiddenTabOptions;

    return (
        <TabBarInsetContext value={FloatingTabBarOccupiedHeight}>
            <Tabs backBehavior="none" screenOptions={screenOptions} tabBar={renderTabBar}>
                <Tabs.Screen name="index" options={indexTabOptions} />
                <Tabs.Screen name="play" options={playTabOptions} />
                <Tabs.Screen name="daily" options={dailyOptions} />
                <Tabs.Screen name="history" options={statsOptions} />
                <Tabs.Screen name="settings" options={settingsOptions} />
            </Tabs>
        </TabBarInsetContext>
    );
};
