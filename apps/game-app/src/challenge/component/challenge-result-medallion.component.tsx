import LucideFlag from "lucide-react-native/icons/flag";
import LucideHeartCrack from "lucide-react-native/icons/heart-crack";
import LucideTrophy from "lucide-react-native/icons/trophy";
import { use, useEffect } from "react";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { CelebrationPulse } from "../../chrome/component/celebration-pulse.component.tsx";
import { ResultHeroIconSize } from "../../chrome/constant/result-hero-icon-size.constant.ts";
import { useReduceMotion } from "../../preference/hook/use-reduce-motion.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { ChallengeResultEnum } from "../enum/challenge-result.enum.ts";

const MedallionSize = 72;
const AppearInput = [0, 1];
const AppearScaleOutput = [0.5, 1];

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

  const appearScale = useDerivedValue(() =>
    interpolate(appear.value, AppearInput, AppearScaleOutput),
  );
  const appearAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: appearScale.value }],
  }));

  let Icon = LucideFlag;
  let iconColor = theme.colors.text.primary;
  if (result === ChallengeResultEnum.WON) {
    Icon = LucideTrophy;
  }
  if (result === ChallengeResultEnum.LOST) {
    Icon = LucideHeartCrack;
    iconColor = theme.colors.danger;
  }

  const icon = <Icon color={iconColor} size={ResultHeroIconSize} strokeWidth={2.2} />;

  if (result === ChallengeResultEnum.WON) {
    return (
      <CelebrationPulse color={theme.colors.text.primary} size={MedallionSize}>
        {icon}
      </CelebrationPulse>
    );
  }

  return <Animated.View style={appearAnimatedStyle}>{icon}</Animated.View>;
};
