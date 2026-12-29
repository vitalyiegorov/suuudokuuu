import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import LucideCheck from "lucide-react-native/icons/check";
import { use } from "react";
import { View } from "react-native";

import { applyColorAlpha } from "../../@generic/util/apply-color-alpha.util.ts";
import { BlackText } from "../../chrome/component/black-text.component.tsx";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { DailyTintAlpha } from "../constant/daily-tint-alpha.constant.ts";
import { DailyWeekDayStateEnum } from "../enum/daily-week-day-state.enum.ts";
import { DailyWeekDayStyles as styles } from "../style/daily-week-day.style.ts";

import type { StyleProp, ViewStyle } from "react-native";

const CheckIconSize = 18;
const CheckStrokeWidth = 3;

interface Props {
  readonly dayOfMonth: number;
  readonly isToday: boolean;
  readonly state: DailyWeekDayStateEnum;
}

export const DailyWeekDayCircle = ({ dayOfMonth, isToday, state }: Props) => {
  const { theme } = use(ThemeContext);

  const { hint, primary } = theme.colors.text;
  const accentColor = applyColorAlpha(theme.colors.accent, 1);
  const circleStyleByState: Record<DailyWeekDayStateEnum, StyleProp<ViewStyle>> = {
    [DailyWeekDayStateEnum.BEFORE_FIRST_GAME]: null,
    [DailyWeekDayStateEnum.SOLVED]: { backgroundColor: theme.colors.ink },
    [DailyWeekDayStateEnum.MISSED]: null,
    [DailyWeekDayStateEnum.TODAY]: [styles.today, { borderColor: accentColor }],
    [DailyWeekDayStateEnum.TODAY_SOLVED]: { backgroundColor: accentColor },
    [DailyWeekDayStateEnum.UPCOMING]: null,
  };
  const contentColorByState: Record<DailyWeekDayStateEnum, string> = {
    [DailyWeekDayStateEnum.BEFORE_FIRST_GAME]: hint,
    [DailyWeekDayStateEnum.SOLVED]: theme.colors.inkText,
    [DailyWeekDayStateEnum.MISSED]: hint,
    [DailyWeekDayStateEnum.TODAY]: primary,
    [DailyWeekDayStateEnum.TODAY_SOLVED]: theme.colors.background,
    [DailyWeekDayStateEnum.UPCOMING]: applyColorAlpha(primary, DailyTintAlpha.upcomingText),
  };
  const isSolved =
    state === DailyWeekDayStateEnum.SOLVED || state === DailyWeekDayStateEnum.TODAY_SOLVED;
  const contentColor = contentColorByState[state];
  const haloColor = isToday
    ? applyColorAlpha(theme.colors.accent, DailyTintAlpha.halo)
    : "transparent";
  const haloStyles = [styles.halo, { borderColor: haloColor }];
  const circleStyles = [styles.circle, circleStyleByState[state]];
  const missedMarkStyles = [styles.missedMark, { backgroundColor: hint }];
  const dayOfMonthStyles = [
    styles.dayOfMonth,
    isToday && styles.dayOfMonthToday,
    { color: contentColor },
  ];

  return (
    <View style={haloStyles}>
      <View style={circleStyles}>
        {isSolved ? (
          <LucideCheck color={contentColor} size={CheckIconSize} strokeWidth={CheckStrokeWidth} />
        ) : (
          <BlackText
            maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
            style={dayOfMonthStyles}
          >
            {dayOfMonth}
          </BlackText>
        )}
        {state === DailyWeekDayStateEnum.MISSED ? <View style={missedMarkStyles} /> : null}
      </View>
    </View>
  );
};
