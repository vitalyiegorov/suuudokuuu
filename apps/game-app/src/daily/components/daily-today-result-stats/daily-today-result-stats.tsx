import { useLingui } from '@lingui/react/macro';
import { use } from 'react';
import { View } from 'react-native';

import { useTimerText } from '../../../@generic/hooks/use-timer-text.hook.ts';
import { applyColorAlpha } from '../../../@generic/utils/apply-color-alpha.util.ts';
import { ThemeContext } from '../../../theme/context/theme.context.tsx';
import { DailyTintAlpha } from '../../constants/daily-tint-alpha.constant.ts';
import { DailyResultStat } from '../daily-result-stat/daily-result-stat.tsx';

import { DailyTodayResultStatsSelectors } from './daily-today-result-stats.selectors.ts';
import { DailyTodayResultStatsStyles as styles } from './daily-today-result-stats.styles.ts';

import type { DailyResultType } from '@suuudokuuu/progress';

interface Props {
    readonly result: DailyResultType;
}

export const DailyTodayResultStats = ({ result }: Props) => {
    const { i18n, t } = useLingui();
    const { theme } = use(ThemeContext);
    const elapsedTimeText = useTimerText(result.elapsedTime);

    const dividerStyles = [styles.divider, { backgroundColor: applyColorAlpha(theme.colors.text.primary, DailyTintAlpha.divider) }];

    return (
        <View style={styles.root}>
            <DailyResultStat label={t`Time`} testID={DailyTodayResultStatsSelectors.Time} value={elapsedTimeText} />

            <View style={dividerStyles} />

            <DailyResultStat
                label={t`Score`}
                testID={DailyTodayResultStatsSelectors.Score}
                value={new Intl.NumberFormat(i18n.locales).format(result.score)}
            />

            <View style={dividerStyles} />

            <DailyResultStat label={t`Mistakes`} testID={DailyTodayResultStatsSelectors.Mistakes} value={String(result.mistakes)} />
        </View>
    );
};
