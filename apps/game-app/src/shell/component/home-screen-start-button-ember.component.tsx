import { AppButton, type AppButtonVariantType, resolveUnistyleForAnimated } from '@suuudokuuu/ui';
import { useEffect } from 'react';
import Animated, { Easing, cancelAnimation, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

import { useReduceMotion } from '../../preference/hook/use-reduce-motion.hook.ts';
import { HomeScreenStartButtonEmberSelectorsEnum } from '../enum/home-screen-start-button-ember-selectors.enum.ts';
import { HomeScreenStartButtonEmberStyles as styles } from '../style/home-screen-start-button-ember.style.ts';

import type { ReactNode } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

const HomeScreenStartButtonEmberEntranceScale = 0.98;
const HomeScreenStartButtonEmberEntranceDurationMs = 180;
const HomeScreenStartButtonEmberEntranceEasingFirstX = 0.16;
const HomeScreenStartButtonEmberEntranceEasingFirstY = 1;
const HomeScreenStartButtonEmberEntranceEasingSecondX = 0.3;
const HomeScreenStartButtonEmberEntranceEasingSecondY = 1;

interface Props {
    readonly children: ReactNode;
    readonly isLoading: boolean;
    readonly onPress: () => void;
    readonly style: StyleProp<ViewStyle>;
    readonly testID: string;
    readonly variant: AppButtonVariantType;
}

export const HomeScreenStartButtonEmber = ({ children, isLoading, onPress, style, testID, variant }: Props) => {
    const reduceMotion = useReduceMotion();
    const entrance = useSharedValue(0);

    useEffect(() => {
        if (!reduceMotion) {
            entrance.set(
                withTiming(1, {
                    duration: HomeScreenStartButtonEmberEntranceDurationMs,
                    easing: Easing.bezier(
                        HomeScreenStartButtonEmberEntranceEasingFirstX,
                        HomeScreenStartButtonEmberEntranceEasingFirstY,
                        HomeScreenStartButtonEmberEntranceEasingSecondX,
                        HomeScreenStartButtonEmberEntranceEasingSecondY
                    )
                })
            );
        }

        return () => cancelAnimation(entrance);
    }, [reduceMotion, entrance]);

    const entranceStyle = useAnimatedStyle(() => ({
        transform: [{ scale: HomeScreenStartButtonEmberEntranceScale + entrance.value * (1 - HomeScreenStartButtonEmberEntranceScale) }]
    }));

    const animatedStyles = reduceMotion ? [] : [entranceStyle];
    const emberWrapperStyle = [resolveUnistyleForAnimated(styles.emberWrapper), ...animatedStyles];
    const emberWrapperTestId = reduceMotion
        ? HomeScreenStartButtonEmberSelectorsEnum.StaticRoot
        : HomeScreenStartButtonEmberSelectorsEnum.AnimatedRoot;

    return (
        <Animated.View style={emberWrapperStyle} testID={emberWrapperTestId}>
            <AppButton isLoading={isLoading} onPress={onPress} size="large" style={style} testID={testID} variant={variant}>
                {children}
            </AppButton>
        </Animated.View>
    );
};
