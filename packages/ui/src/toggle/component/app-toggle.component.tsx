import { use, useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
    createAnimatedComponent,
    interpolate,
    interpolateColor,
    useAnimatedStyle,
    useSharedValue,
    withSpring,
    withTiming
} from 'react-native-reanimated';
import { useUnistyles } from 'react-native-unistyles';

import { APP_TOGGLE_SIZE } from '../constant/app-toggle-size.constant.ts';
import { ReduceMotionContext } from '../context/reduce-motion.context.ts';
import { AppToggleStyles as styles } from '../style/app-toggle.style.ts';
import { resolveUnistyleForAnimated } from '../util/resolve-unistyle-for-animated.util.ts';

const AppToggleOffKnobScale = 20 / APP_TOGGLE_SIZE.KNOB;
const AppToggleKnobTravel = APP_TOGGLE_SIZE.TRACK_WIDTH - APP_TOGGLE_SIZE.KNOB - APP_TOGGLE_SIZE.KNOB_INSET * 2;
const AppToggleMinimumTouchTarget = 44;
const AppToggleHitSlop = (AppToggleMinimumTouchTarget - APP_TOGGLE_SIZE.TRACK_HEIGHT) / 2;
const AppToggleSpringConfig = { dampingRatio: 0.85, duration: 220 };
const AppTogglePressTimingConfig = { duration: 100 };
const AppTogglePressedScale = 0.94;
const AppToggleDisabledOpacity = 0.48;
const AppToggleOffTrackOpacity = 0.14;
const AppToggleOffKnobOpacity = 0.58;

const AnimatedPressable = createAnimatedComponent(Pressable);

interface Props {
    readonly accessibilityLabel: string;
    readonly disabled?: boolean;
    readonly onValueChange: (value: boolean) => void;
    readonly testID?: string | undefined;
    readonly value: boolean;
}

export const AppToggle = ({ accessibilityLabel, disabled = false, onValueChange, testID, value }: Props) => {
    const { theme } = useUnistyles();
    const isReduceMotionEnabled = use(ReduceMotionContext);
    const progress = useSharedValue(value ? 1 : 0);
    const pressed = useSharedValue(0);

    useEffect(() => {
        const targetProgress = value ? 1 : 0;

        progress.set(isReduceMotionEnabled ? targetProgress : withSpring(targetProgress, AppToggleSpringConfig));
    }, [value, isReduceMotionEnabled, progress]);

    const handlePress = () => {
        onValueChange(!value);
    };
    const handlePressIn = () => {
        pressed.set(isReduceMotionEnabled ? 1 : withTiming(1, AppTogglePressTimingConfig));
    };
    const handlePressOut = () => {
        pressed.set(isReduceMotionEnabled ? 0 : withTiming(0, AppTogglePressTimingConfig));
    };

    const knobOffColor = theme.colors.text.primary;
    const knobOnColor = theme.colors.background;
    const pressableAnimatedStyles = useAnimatedStyle(() => ({
        transform: [{ scale: interpolate(pressed.value, [0, 1], [1, AppTogglePressedScale]) }]
    }));
    const trackFillAnimatedStyles = useAnimatedStyle(() => ({
        opacity: interpolate(progress.value, [0, 1], [AppToggleOffTrackOpacity, 1])
    }));
    const knobAnimatedStyles = useAnimatedStyle(() => ({
        backgroundColor: interpolateColor(progress.value, [0, 1], [knobOffColor, knobOnColor]),
        opacity: interpolate(progress.value, [0, 1], [AppToggleOffKnobOpacity, 1]),
        transform: [{ scale: interpolate(progress.value, [0, 1], [AppToggleOffKnobScale, 1]) }]
    }));
    const knobTravelAnimatedStyles = useAnimatedStyle(() => ({ width: interpolate(progress.value, [0, 1], [0, AppToggleKnobTravel]) }));
    const pressableStyles = [resolveUnistyleForAnimated(styles.pressable), pressableAnimatedStyles];
    const trackStyles = [styles.track, { opacity: disabled ? AppToggleDisabledOpacity : 1 }];
    const trackFillStyles = [resolveUnistyleForAnimated(styles.trackFill), trackFillAnimatedStyles];
    const knobStyles = [resolveUnistyleForAnimated(styles.knob), knobAnimatedStyles];
    const accessibilityState = { checked: value, disabled };

    return (
        <AnimatedPressable
            aria-checked={value}
            accessibilityLabel={accessibilityLabel}
            accessibilityRole="switch"
            disabled={disabled}
            accessibilityState={accessibilityState}
            hitSlop={AppToggleHitSlop}
            onPress={handlePress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={pressableStyles}
            testID={testID}
        >
            <View style={trackStyles}>
                <Animated.View style={trackFillStyles} />
                <Animated.View style={knobTravelAnimatedStyles} />
                <Animated.View style={knobStyles} />
            </View>
        </AnimatedPressable>
    );
};
