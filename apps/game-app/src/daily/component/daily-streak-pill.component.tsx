import { plural } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { AppChip } from "@suuudokuuu/ui";
import LucideFlame from "lucide-react-native/icons/flame";
import { use } from "react";
import { View } from "react-native";

import { isPositiveNumber } from "@rnw-community/shared";

import { applyColorAlpha } from "../../@generic/util/apply-color-alpha.util.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { DailyStreakPillSelectorsEnum } from "../enum/daily-streak-pill-selectors.enum.ts";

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
  const streakTone = hasStreak ? "primary" : "hint";
  const flame = <LucideFlame color={flameColor} fill={flameFill} size={FlameIconSize} />;

  return (
    <View
      accessibilityLabel={t({
        message: plural(streak, { one: "# day streak", other: "# day streak" }),
      })}
      accessibilityRole="text"
      accessible
      testID={DailyStreakPillSelectorsEnum.Root}
    >
      <AppChip
        leading={flame}
        text={String(streak)}
        textTestID={DailyStreakPillSelectorsEnum.Streak}
        tone={streakTone}
      />
    </View>
  );
};
