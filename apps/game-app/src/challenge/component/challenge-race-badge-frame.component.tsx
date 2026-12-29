import { use } from "react";
import Animated, { FadeIn } from "react-native-reanimated";

import { useReduceMotion } from "../../preference/hook/use-reduce-motion.hook.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { ChallengeRaceBadgeStyles as styles } from "../style/challenge-race-badge.style.ts";

import type { ReactNode } from "react";

const EnterDurationMs = 220;

interface Props {
  readonly children: ReactNode;
  readonly testID: string;
}

export const ChallengeRaceBadgeFrame = ({ children, testID }: Props) => {
  const { theme } = use(ThemeContext);
  const isMotionReduced = useReduceMotion();

  const frameStyle = [styles.badge, { borderColor: theme.colors.surface.border }];
  const enteringProps = isMotionReduced ? {} : { entering: FadeIn.duration(EnterDurationMs) };

  return (
    <Animated.View style={frameStyle} testID={testID} {...enteringProps}>
      {children}
    </Animated.View>
  );
};
