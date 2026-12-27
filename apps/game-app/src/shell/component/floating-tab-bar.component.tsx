import { use } from 'react';
import { Platform, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { EdgeFade } from '@rnw-community/react-native-screen-chrome';
import { isNotEmptyString } from '@rnw-community/shared';

import { ScreenChromeThemeProvider } from '../../chrome/component/screen-chrome-theme-provider.component.tsx';
import { useBackdropRecompositeRef } from '../../chrome/hook/use-backdrop-recomposite-ref.hook.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { FloatingTabBarConstant } from '../constant/floating-tab-bar.constant.ts';
import { FloatingTabBarStyles as styles } from '../style/floating-tab-bar.style.ts';

import { FloatingTabBarItem } from './floating-tab-bar-item.component.tsx';
import { FloatingTabBarSurface } from './floating-tab-bar-surface.component.tsx';
import { FloatingTabList } from './floating-tab-list.component.tsx';

import type { BottomTabBarProps } from 'expo-router/tabs';

const FloatingTabBarEdgeFadeHeight = Platform.select({ web: 76, default: 96 });
const FloatingTabBarIconSize = 22;

export const FloatingTabBar = ({ state, descriptors, emitter, navigateToTab }: BottomTabBarProps) => {
    const { theme } = use(ThemeContext);
    const backdropRecompositeRef = useBackdropRecompositeRef();
    const safeAreaInsets = useSafeAreaInsets();

    const anchorStyles = [styles.anchor, { bottom: safeAreaInsets.bottom + FloatingTabBarConstant.bottomMargin }];

    return (
        <>
            <ScreenChromeThemeProvider>
                <EdgeFade height={FloatingTabBarEdgeFadeHeight} position="bottom" />
            </ScreenChromeThemeProvider>

            <View pointerEvents="box-none" ref={backdropRecompositeRef} style={anchorStyles}>
                <FloatingTabBarSurface>
                    <FloatingTabList style={styles.row}>
                        {state.routes.map((route, index) => {
                            const options = descriptors[route.key]?.options;
                            const isFocused = state.index === index;
                            const iconColor = isFocused ? theme.colors.text.primary : theme.colors.text.hint;
                            const label = isNotEmptyString(options?.title) ? options.title : route.name;

                            const handlePress = () => {
                                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });

                                if (!isFocused && !event.defaultPrevented) {
                                    navigateToTab(route.key);
                                }
                            };

                            return (
                                <FloatingTabBarItem
                                    accessibilityLabel={label}
                                    isFocused={isFocused}
                                    key={route.key}
                                    label={label}
                                    onPress={handlePress}
                                    testID={options?.tabBarButtonTestID}
                                >
                                    {options?.tabBarIcon?.({ color: iconColor, focused: isFocused, size: FloatingTabBarIconSize })}
                                </FloatingTabBarItem>
                            );
                        })}
                    </FloatingTabList>
                </FloatingTabBarSurface>
            </View>
        </>
    );
};
