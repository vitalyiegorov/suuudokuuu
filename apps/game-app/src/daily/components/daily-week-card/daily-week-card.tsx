import { plural } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import { use } from 'react';
import { View } from 'react-native';

import { isPositiveNumber } from '@rnw-community/shared';

import { BlackText } from '../../../@generic/components/black-text/black-text.tsx';
import { applyColorAlpha } from '../../../@generic/utils/apply-color-alpha.util.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { DailyTintAlpha } from '../../constants/daily-tint-alpha.constant.ts';
import { dailyGetWeekDays } from '../../utils/daily-get-week-days.util.ts';
import { DailyCard } from '../daily-card/daily-card.tsx';
import { DailyWeekDay } from '../daily-week-day/daily-week-day.tsx';
import { DailyWeekStripSelectors } from '../daily-week-strip/daily-week-strip.selectors.ts';

import { DailyWeekCardSelectors } from './daily-week-card.selectors.ts';
import { DailyWeekCardStyles as styles } from './daily-week-card.styles.ts';

interface Props {
    readonly bestStreak: number;
    readonly completedDayNumbers: readonly number[];
    readonly todayDayNumber: number;
}

export const DailyWeekCard = ({ bestStreak, completedDayNumbers, todayDayNumber }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    const bestStreakStyles = [
        styles.bestStreak,
        { borderTopColor: applyColorAlpha(theme.colors.text.primary, DailyTintAlpha.divider), color: theme.colors.text.hint }
    ];
    const bestStreakLine = isPositiveNumber(bestStreak) ? (
        <BlackText style={bestStreakStyles} testID={DailyWeekCardSelectors.BestStreak}>
            {t({ message: plural(bestStreak, { one: 'Best streak: # day', other: 'Best streak: # days' }) })}
        </BlackText>
    ) : null;

    return (
        <DailyCard>
            <View style={styles.strip} testID={DailyWeekStripSelectors.Root}>
                {dailyGetWeekDays(todayDayNumber, completedDayNumbers).map(day => (
                    <DailyWeekDay day={day} key={day.dayNumber} />
                ))}
            </View>

            {bestStreakLine}
        </DailyCard>
    );
};
