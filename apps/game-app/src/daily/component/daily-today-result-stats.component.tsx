import { useLingui } from '@lingui/react/macro';
import { use } from 'react';
import { View } from 'react-native';

import { useTimerText } from '../../@generic/hook/use-timer-text.hook.ts';
import { applyColorAlpha } from '../../@generic/util/apply-color-alpha.util.ts';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { DailyTintAlpha } from '../constant/daily-tint-alpha.constant.ts';
import { DailyTodayResultStatsSelectors } from '../enum/daily-today-result-stats-selectors.enum.ts';
import { DailyTodayResultStatsStyles as styles } from '../style/daily-today-result-stats.style.ts';

import { DailyResultStat } from './daily-result-stat.component.tsx';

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
