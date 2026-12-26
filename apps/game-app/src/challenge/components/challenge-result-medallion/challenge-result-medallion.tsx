import { resolveUnistyleForAnimated } from '@suuudokuuu/ui';
import LucideFlag from 'lucide-react-native/icons/flag';
import LucideHeartCrack from 'lucide-react-native/icons/heart-crack';
import LucideTrophy from 'lucide-react-native/icons/trophy';
import { use, useEffect } from 'react';
import { View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, useDerivedValue, useSharedValue, withSpring } from 'react-native-reanimated';

import { CelebrationPulse } from '../../../@generic/components/celebration-pulse/celebration-pulse.tsx';
import { useReduceMotion } from '../../../preference/hook/use-reduce-motion.hook.ts';
import { ThemeContext } from '../../../theme/context/theme.context.ts';
import { ChallengeResultEnum } from '../../enums/challenge-result.enum.ts';

import { ChallengeResultMedallionStyles as styles } from './challenge-result-medallion.styles.ts';

const MedallionSize = 72;
const AppearInput = [0, 1];
const AppearScaleOutput = [0.5, 1];
const IconSize = 34;

interface Props {
    readonly result: ChallengeResultEnum;
}

export const ChallengeResultMedallion = ({ result }: Props) => {
    const { theme } = use(ThemeContext);

    const isMotionReduced = useReduceMotion();

    const appear = useSharedValue(0);

    useEffect(() => {
        appear.set(isMotionReduced ? 1 : withSpring(1, { damping: 12, stiffness: 160 }));
    }, [isMotionReduced, appear]);

    const appearScale = useDerivedValue(() => interpolate(appear.value, AppearInput, AppearScaleOutput));
    const appearAnimatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: appearScale.value }] }));

    let Icon = LucideFlag;
    let iconColor = theme.colors.inkText;
    if (result === ChallengeResultEnum.WON) {
        Icon = LucideTrophy;
    }
    if (result === ChallengeResultEnum.LOST) {
        Icon = LucideHeartCrack;
        iconColor = theme.colors.danger;
    }

    const medalStyle = [resolveUnistyleForAnimated(styles.medal), { backgroundColor: theme.colors.ink }];
    const medal = (
        <View style={medalStyle}>
            <Icon color={iconColor} size={IconSize} strokeWidth={1.8} />
        </View>
    );

    if (result === ChallengeResultEnum.WON) {
        return (
            <View style={styles.wrap}>
                <CelebrationPulse color={theme.colors.ink} size={MedallionSize}>
                    {medal}
                </CelebrationPulse>
            </View>
        );
    }

    return (
        <View style={styles.wrap}>
            <Animated.View style={appearAnimatedStyle}>{medal}</Animated.View>
        </View>
    );
};
