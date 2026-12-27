import { plural } from '@lingui/core/macro';
import { Trans, useLingui } from '@lingui/react/macro';
import { AppSurfaceCard } from '@suuudokuuu/ui';
import { use } from 'react';
import { View } from 'react-native';

import { BlackText } from '../../chrome/component/black-text.component.tsx';
import { ThemeContext } from '../../theme/context/theme.context.ts';
import { DailyStreakSummarySelectorsEnum } from '../enum/daily-streak-summary-selectors.enum.ts';
import { DailyStreakSummaryStyles as styles } from '../style/daily-streak-summary.style.ts';

interface Props {
    readonly bestStreak: number;
    readonly streak: number;
}

export const DailyStreakSummary = ({ bestStreak, streak }: Props) => {
    const { t } = useLingui();
    const { theme } = use(ThemeContext);

    const labelStyles = [styles.label, { color: theme.colors.text.hint }];
    const valueStyles = [styles.value, { color: theme.colors.text.primary }];
    const streakText = t({ message: plural(streak, { one: '# day streak', other: '# day streak' }) });
    const bestStreakText = t({ message: plural(bestStreak, { one: 'Best streak: # day', other: 'Best streak: # days' }) });

    return (
        <AppSurfaceCard size="compact" testID={DailyStreakSummarySelectorsEnum.Root}>
            <View style={styles.content}>
                <BlackText style={labelStyles}>
                    <Trans>Daily challenge</Trans>
                </BlackText>

                <BlackText style={valueStyles} testID={DailyStreakSummarySelectorsEnum.Streak}>
                    {streakText}
                </BlackText>

                <BlackText style={labelStyles} testID={DailyStreakSummarySelectorsEnum.BestStreak}>
                    {bestStreakText}
                </BlackText>
            </View>
        </AppSurfaceCard>
    );
};
