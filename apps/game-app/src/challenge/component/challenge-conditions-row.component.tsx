import { useLingui } from "@lingui/react/macro";
import { AppText, hasLargeText, resolveUnistyleForAnimated } from "@suuudokuuu/ui";
import Zap from "lucide-react-native/icons/zap";
import { useWindowDimensions } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useUnistyles } from "react-native-unistyles";

import { useReduceMotion } from "../../preference/hook/use-reduce-motion.hook.ts";
import { ChallengeConditionsRowSelectorsEnum } from "../enum/challenge-conditions-row-selectors.enum.ts";
import { ChallengeConditionsRowStyles as styles } from "../style/challenge-conditions-row.style.ts";

const GlyphSize = 12;
const EnterDurationMs = 220;
const ExitDurationMs = 140;

export const ChallengeConditionsRow = () => {
  const { t } = useLingui();
  const { theme } = useUnistyles();

  const isMotionReduced = useReduceMotion();
  const { fontScale } = useWindowDimensions();

  const rowStyles = resolveUnistyleForAnimated(styles.row);
  const conditions = [t`no pause`, t`recorded`, t`shareable`].join(" · ");
  const fitProps = !hasLargeText(fontScale) && { adjustsFontSizeToFit: true, numberOfLines: 1 };
  const transitionProps = isMotionReduced
    ? {}
    : { entering: FadeIn.duration(EnterDurationMs), exiting: FadeOut.duration(ExitDurationMs) };

  return (
    <Animated.View
      style={rowStyles}
      testID={ChallengeConditionsRowSelectorsEnum.Root}
      {...transitionProps}
    >
      <Zap
        color={theme.colors.text.primary}
        fill={theme.colors.text.primary}
        size={GlyphSize}
        strokeWidth={2.4}
      />

      <AppText {...fitProps} style={styles.text} variant="captionStrong">
        {conditions}
      </AppText>
    </Animated.View>
  );
};
