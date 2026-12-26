import { resolveUnistyleForAnimated } from '@suuudokuuu/ui';
import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
    Easing,
    interpolate,
    useAnimatedStyle,
    useDerivedValue,
    useSharedValue,
    withRepeat,
    withSpring,
    withTiming
} from 'react-native-reanimated';
import { useUnistyles } from 'react-native-unistyles';

import { useReduceMotion } from '../../preference/hook/use-reduce-motion.hook.ts';
import { CelebrationPulseExtraRings } from '../constant/celebration-pulse-extra-rings.constant.ts';
import { CelebrationPulseRepeatCount } from '../constant/celebration-pulse-repeat-count.constant.ts';
import { useIridescentColor } from '../hook/use-iridescent-color.hook.ts';
import { CelebrationPulseStyles as styles } from '../style/celebration-pulse.style.ts';

import { CelebrationPulseRing } from './celebration-pulse-ring.component.tsx';

import type { CelebrationPulseVariantType } from '../type/celebration-pulse-variant.type.ts';
import type { ReactNode } from 'react';

const PulseDurationMs = 1500;
const UnitInput = [0, 1];
const AppearScaleOutput = [0.5, 1];
const RingOpacityStart = 0.2;
const RingOpacityOutput = [RingOpacityStart, 0];
const RingScaleEnd = 1.25;
const RingScaleOutput = [0.7, RingScaleEnd];
const ContentPulsePeak = 1.05;
const ContentPulseInput = [0, 0.5, 1];
const ContentPulseOutput = [1, ContentPulsePeak, 1];

interface Props {
    readonly children: ReactNode;
    readonly color: string;
    readonly size: number;
    readonly variant?: CelebrationPulseVariantType;
}

export const CelebrationPulse = ({ children, color, size, variant = 'default' }: Props) => {
    const { theme } = useUnistyles();
    const isMotionReduced = useReduceMotion();
    const pulse = useSharedValue(0);
    const appear = useSharedValue(0);
    const isInfinityVariant = variant === 'infinity';
    const hellRingColorValue = useDerivedValue(() => theme.colors.danger);
    const infinityRingColorValue = useIridescentColor(theme, isInfinityVariant && !isMotionReduced);
    const extraRingColorValue = isInfinityVariant ? infinityRingColorValue : hellRingColorValue;
    const extraRingConfigs = isMotionReduced ? [] : CelebrationPulseExtraRings[variant];

    useEffect(() => {
        appear.set(isMotionReduced ? 1 : withSpring(1, { damping: 12, stiffness: 160 }));
    }, [isMotionReduced, appear]);
    useEffect(() => {
        if (isMotionReduced) {
            return;
        }

        pulse.set(
            withRepeat(withTiming(1, { duration: PulseDurationMs, easing: Easing.out(Easing.ease) }), CelebrationPulseRepeatCount, false)
        );
    }, [isMotionReduced, pulse]);

    const appearScale = useDerivedValue(() => interpolate(appear.value, UnitInput, AppearScaleOutput));
    const contentAnimatedStyle = useAnimatedStyle(() => {
        const pulseScale = interpolate(pulse.value, ContentPulseInput, ContentPulseOutput);

        return { transform: [{ scale: appearScale.value * pulseScale }] };
    });
    const ringAnimatedStyle = useAnimatedStyle(() => ({
        opacity: interpolate(pulse.value, UnitInput, RingOpacityOutput),
        transform: [{ scale: interpolate(pulse.value, UnitInput, RingScaleOutput) }]
    }));

    const wrapStyle = [styles.wrap, { height: size, width: size }];
    const ringStyle = [resolveUnistyleForAnimated(styles.ring), { backgroundColor: color, height: size, width: size }, ringAnimatedStyle];
    const contentStyle = [resolveUnistyleForAnimated(styles.content), contentAnimatedStyle];

    return (
        <View style={wrapStyle}>
            <Animated.View style={ringStyle} />

            {extraRingConfigs.map(extraRingConfig => (
                <CelebrationPulseRing
                    colorValue={extraRingColorValue}
                    delayMs={extraRingConfig.delayMs}
                    key={extraRingConfig.delayMs}
                    opacityOutput={extraRingConfig.opacityOutput}
                    scaleOutput={extraRingConfig.scaleOutput}
                    size={size}
                />
            ))}

            <Animated.View style={contentStyle}>{children}</Animated.View>
        </View>
    );
};
