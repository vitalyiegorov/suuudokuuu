import { useLingui } from '@lingui/react/macro';
import { use } from 'react';
import { View } from 'react-native';

import { applyColorAlpha } from '../../@generic/util/apply-color-alpha.util.ts';
import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { DailyTintAlpha } from '../constant/daily-tint-alpha.constant.ts';
import { DailyWeekDaySelectorsEnum } from '../enum/daily-week-day-selectors.enum.ts';
import { DailyWeekDayStateEnum } from '../enum/daily-week-day-state.enum.ts';
import { DailyWeekDayStyles as styles } from '../style/daily-week-day.style.ts';
import { dailyGetDateString } from '../util/daily-get-date-string.util.ts';

import { DailyDifficultyBars } from './daily-difficulty-bars.component.tsx';
import { DailyWeekDayCircle } from './daily-week-day-circle.component.tsx';

import type { DailyWeekDayInterface } from '../interface/daily-week-day.interface.ts';

const DimmedOpacity = 0.45;

interface Props {
    readonly day: DailyWeekDayInterface;
}

export const DailyWeekDay = ({ day }: Props) => {
    const { i18n, t } = useLingui();
    const { theme } = use(ThemeContext);

    const { hint, primary } = theme.colors.text;
    const stateTextByState: Record<DailyWeekDayStateEnum, string> = {
        [DailyWeekDayStateEnum.SOLVED]: t`Solved`,
        [DailyWeekDayStateEnum.MISSED]: t`Not solved`,
        [DailyWeekDayStateEnum.TODAY]: t`Today`,
        [DailyWeekDayStateEnum.TODAY_SOLVED]: t`Solved today`,
        [DailyWeekDayStateEnum.UPCOMING]: t`Upcoming`
    };
    const isToday = day.state === DailyWeekDayStateEnum.TODAY || day.state === DailyWeekDayStateEnum.TODAY_SOLVED;
    const isDimmed = day.state === DailyWeekDayStateEnum.MISSED || day.state === DailyWeekDayStateEnum.UPCOMING;
    const date = new Date(dailyGetDateString(day.dayNumber));
    const dateText = new Intl.DateTimeFormat(i18n.locales, { day: 'numeric', month: 'short', timeZone: 'UTC', weekday: 'short' }).format(
        date
    );
    const stateText = stateTextByState[day.state];
    const linkColor = applyColorAlpha(theme.colors.accent, DailyTintAlpha.link);
    const weekdayStyles = [styles.weekday, isToday && styles.weekdayToday, { color: isToday ? primary : hint }];
    const barsStyles = { opacity: isDimmed ? DimmedOpacity : 1 };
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

            <BlackText style={weekdayStyles}>
                {new Intl.DateTimeFormat(i18n.locales, { timeZone: 'UTC', weekday: 'short' }).format(date)}
            </BlackText>

            <DailyWeekDayCircle dayOfMonth={date.getUTCDate()} isToday={isToday} state={day.state} />

            <View style={barsStyles}>
                <DailyDifficultyBars color={applyColorAlpha(primary, DailyTintAlpha.bars)} difficulty={day.difficulty} />
            </View>
        </View>
    );
};
