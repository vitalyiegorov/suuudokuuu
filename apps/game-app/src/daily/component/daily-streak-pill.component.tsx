import { plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import LucideFlame from "lucide-react-native/icons/flame";
import { use } from "react";
import { View } from "react-native";

import { isPositiveNumber } from "@rnw-community/shared";

import { applyColorAlpha } from "../../@generic/util/apply-color-alpha.util.ts";
import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { DailyStreakPillSelectorsEnum } from "../enum/daily-streak-pill-selectors.enum.ts";
import { DailyStreakPillStyles as styles } from "../style/daily-streak-pill.style.ts";

const FlameIconSize = 20;

interface Props {
  readonly isTodaySolved: boolean;
  readonly streak: number;
}

export const DailyStreakPill = ({ isTodaySolved, streak }: Props) => {
  const { t } = useLingui();
  const { theme } = use(ThemeContext);

  const hasStreak = isPositiveNumber(streak);
  const flameColor = hasStreak ? applyColorAlpha(theme.colors.accent, 1) : theme.colors.text.hint;
  const flameFill = isTodaySolved ? flameColor : "transparent";
  const rootStyles = [styles.root, { borderColor: theme.colors.surface.border }];
  const streakStyles = [
    styles.streak,
    { color: hasStreak ? theme.colors.text.primary : theme.colors.text.hint },
  ];

  return (
    <View
      accessibilityLabel={t({
        message: plural(streak, { one: "# day streak", other: "# day streak" }),
      })}
      accessibilityRole="text"
      accessible
      style={rootStyles}
      testID={DailyStreakPillSelectorsEnum.Root}
    >
      <LucideFlame color={flameColor} fill={flameFill} size={FlameIconSize} />

      <BlackText
        maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
        style={streakStyles}
        testID={DailyStreakPillSelectorsEnum.Streak}
      >
        {streak}
      </BlackText>
    </View>
  );
};
