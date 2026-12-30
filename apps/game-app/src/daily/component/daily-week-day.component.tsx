import { useLingui } from "@lingui/react/macro";
import {
  DisplayMaxFontSizeMultiplierConstant,
  MetricMinimumFontScaleConstant,
} from "@suuudokuuu/theme";
import { AppText, useCappedTextStyle } from "@suuudokuuu/ui";
import { use } from "react";
import { View } from "react-native";

import { applyColorAlpha } from "../../@generic/util/apply-color-alpha.util.ts";
import { ThemeContext } from "../../theme/context/theme.context.ts";
import { DailyTintAlpha } from "../constant/daily-tint-alpha.constant.ts";
import { DailyWeekDaySelectorsEnum } from "../enum/daily-week-day-selectors.enum.ts";
import { DailyWeekDayStateEnum } from "../enum/daily-week-day-state.enum.ts";
import { DailyWeekDayStyles as styles } from "../style/daily-week-day.style.ts";
import { dailyGetDateString } from "../util/daily-get-date-string.util.ts";

import { DailyWeekDayCircle } from "./daily-week-day-circle.component.tsx";

import type { DailyWeekDayInterface } from "../interface/daily-week-day.interface.ts";

interface Props {
  readonly day: DailyWeekDayInterface;
}

export const DailyWeekDay = ({ day }: Props) => {
  const { i18n, t } = useLingui();
  const { theme } = use(ThemeContext);

  const stateTextByState: Record<DailyWeekDayStateEnum, string> = {
    [DailyWeekDayStateEnum.BEFORE_FIRST_GAME]: t`Not solved`,
    [DailyWeekDayStateEnum.SOLVED]: t`Solved`,
    [DailyWeekDayStateEnum.MISSED]: t`Not solved`,
    [DailyWeekDayStateEnum.TODAY]: t`Today`,
    [DailyWeekDayStateEnum.TODAY_SOLVED]: t`Solved today`,
    [DailyWeekDayStateEnum.UPCOMING]: t`Upcoming`,
  };
  const isToday =
    day.state === DailyWeekDayStateEnum.TODAY || day.state === DailyWeekDayStateEnum.TODAY_SOLVED;
  const date = new Date(dailyGetDateString(day.dayNumber));
  const dateText = new Intl.DateTimeFormat(i18n.locales, {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
    weekday: "short",
  }).format(date);
  const stateText = stateTextByState[day.state];
  const linkColor = applyColorAlpha(theme.colors.accent, DailyTintAlpha.link);
  const weekdayTone = isToday ? "primary" : "hint";
  const weekdayVariant = isToday ? "captionStrong" : "caption";
  const weekdayStyle = useCappedTextStyle(weekdayVariant, DisplayMaxFontSizeMultiplierConstant);
  const linkToPreviousStyles = [styles.link, styles.linkToPrevious, { backgroundColor: linkColor }];
  const linkToNextStyles = [styles.link, styles.linkToNext, { backgroundColor: linkColor }];

  return (
    <View
      accessibilityLabel={t`${dateText}, ${stateText}`}
      accessible
      style={styles.column}
      testID={`${DailyWeekDaySelectorsEnum.Root}.${day.dayNumber}`}
    >
      {day.isLinkedToPrevious ? <View style={linkToPreviousStyles} /> : null}
      {day.isLinkedToNext ? <View style={linkToNextStyles} /> : null}

      <AppText
        adjustsFontSizeToFit
        allowFontScaling={false}
        minimumFontScale={MetricMinimumFontScaleConstant}
        numberOfLines={1}
        style={weekdayStyle}
        tone={weekdayTone}
        variant={weekdayVariant}
      >
        {new Intl.DateTimeFormat(i18n.locales, { timeZone: "UTC", weekday: "short" }).format(date)}
      </AppText>

      <DailyWeekDayCircle dayOfMonth={date.getUTCDate()} isToday={isToday} state={day.state} />
    </View>
  );
};
