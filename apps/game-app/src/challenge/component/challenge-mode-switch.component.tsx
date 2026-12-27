import { useLingui } from '@lingui/react/macro';
import { CompactMaxFontSizeMultiplierConstant } from '@suuudokuuu/theme';
import { resolveUnistyleForAnimated } from '@suuudokuuu/ui';
import { ImpactFeedbackStyle } from 'expo-haptics';
import Zap from 'lucide-react-native/icons/zap';
import { useEffect } from 'react';
import { Pressable } from 'react-native';
import Animated, {
    createAnimatedComponent,
    interpolate,
    interpolateColor,
    useAnimatedStyle,
    useSharedValue,
    withTiming
} from 'react-native-reanimated';
import { useUnistyles } from 'react-native-unistyles';

import { emptyFn } from '@rnw-community/shared';

import { useReduceMotion } from '../../preference/hook/use-reduce-motion.hook.ts';
import { useSettings } from '../../preference/hook/use-settings.hook.ts';
import { useVibration } from '../../preference/hook/use-vibration.hook.ts';
import { updateSettings } from '../../preference/util/update-settings.util.ts';
import { ChallengeModeSwitchSelectorsEnum } from '../enum/challenge-mode-switch-selectors.enum.ts';
import { ChallengeModeSwitchStyles as styles } from '../style/challenge-mode-switch.style.ts';

const AnimatedPressable = createAnimatedComponent(Pressable);

const GlyphSize = 11;
const PressedScale = 0.94;
const ColorDurationMs = 180;
const PressDurationMs = 90;
const InstantDurationMs = 0;

export const ChallengeModeSwitch = () => {
    const { t } = useLingui();
    const { theme } = useUnistyles();
    const [, hapticImpact] = useVibration();
    const isChallengeMode = useSettings().lastGameChallengeMode;
    const isMotionReduced = useReduceMotion();
    const colorDurationMs = isMotionReduced ? InstantDurationMs : ColorDurationMs;
    const pressDurationMs = isMotionReduced ? InstantDurationMs : PressDurationMs;

    const progress = useSharedValue(isChallengeMode ? 1 : 0);
    const pressed = useSharedValue(0);

    useEffect(() => {
        progress.set(withTiming(isChallengeMode ? 1 : 0, { duration: colorDurationMs }));
    }, [isChallengeMode, colorDurationMs, progress]);

    const handlePress = () => {
        hapticImpact(ImpactFeedbackStyle.Light);
        void updateSettings({ lastGameChallengeMode: !isChallengeMode }).catch(emptyFn);
    };
    const handlePressIn = () => {
        pressed.set(withTiming(1, { duration: pressDurationMs }));
    };
    const handlePressOut = () => {
        pressed.set(withTiming(0, { duration: pressDurationMs }));
    };

    const chipAnimatedStyles = useAnimatedStyle(() => ({
        backgroundColor: interpolateColor(progress.value, [0, 1], ['rgba(0, 0, 0, 0)', theme.colors.ink]),
        borderColor: interpolateColor(progress.value, [0, 1], [theme.colors.surface.border, theme.colors.ink]),
        transform: [{ scale: interpolate(pressed.value, [0, 1], [1, isMotionReduced ? 1 : PressedScale]) }]
    }));
    const contentAnimatedStyles = useAnimatedStyle(() => ({
        color: interpolateColor(progress.value, [0, 1], [theme.colors.text.hint, theme.colors.inkText])
    }));

    const chipStyles = [resolveUnistyleForAnimated(styles.chip), chipAnimatedStyles];
    const labelStyles = [resolveUnistyleForAnimated(styles.label), contentAnimatedStyles];
    const glyphColor = isChallengeMode ? theme.colors.inkText : theme.colors.text.hint;
    const glyphFill = isChallengeMode ? glyphColor : 'transparent';
    const accessibilityState = { checked: isChallengeMode };

    return (
        <AnimatedPressable
            aria-checked={isChallengeMode}
            accessibilityHint={t`Challenge runs cannot be paused and record when you leave the app`}
            accessibilityLabel={t`Challenge mode`}
            accessibilityRole="switch"
            accessibilityState={accessibilityState}
            onPress={handlePress}
            onPressIn={handlePressIn}
            onPressOut={handlePressOut}
            style={chipStyles}
            testID={ChallengeModeSwitchSelectorsEnum.Root}
        >
            <Zap color={glyphColor} fill={glyphFill} size={GlyphSize} strokeWidth={2.6} />

            <Animated.Text maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant} style={labelStyles}>
                {t`Challenge`}
            </Animated.Text>
        </AnimatedPressable>
    );
};
