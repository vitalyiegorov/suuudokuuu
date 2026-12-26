import { Trans, useLingui } from '@lingui/react/macro';
import { View } from 'react-native';

import { useTimerText } from '../../@generic/hook/use-timer-text.hook.ts';
import { HistoryMissingValueText } from '../constant/history-missing-value-text.constant.ts';
import { HistoryProgressBoxStyles as styles } from '../style/history-progress-box.style.ts';
import { historyGetTotals } from '../util/history-get-totals.util.ts';

import { HistoryProgressBoxCell } from './history-progress-box-cell.component.tsx';
import { HistorySectionTitle } from './history-section-title.component.tsx';

import type { DifficultyStatsType } from '@suuudokuuu/progress';

interface Props {
    readonly difficultyStats: readonly DifficultyStatsType[];
    readonly playedDayNumbers: readonly number[];
}

export const HistoryProgressBox = ({ difficultyStats, playedDayNumbers }: Props) => {
    const { t } = useLingui();
    const totals = historyGetTotals(difficultyStats, playedDayNumbers);
    const bestTimeText = useTimerText(totals.bestTime);
    const bestScoreText = totals.bestScore > 0 ? String(totals.bestScore) : HistoryMissingValueText;
    const bestTimeValueText = totals.bestTime > 0 ? bestTimeText : HistoryMissingValueText;
    const averageTimeText = useTimerText(totals.averageTime);

    const cells = [
        { isSelected: false, label: t`Played`, value: String(totals.gamesCompleted) },
        { isSelected: true, label: t`Win rate`, value: `${totals.winRate}%` },
        { isSelected: false, label: t`Play streak`, value: String(totals.dayStreak) },
        { isSelected: false, label: t`Best score`, value: bestScoreText },
        { isSelected: false, label: t`Best time`, value: bestTimeValueText },
        { isSelected: false, label: t`Average`, value: averageTimeText },
        { isSelected: false, label: t`Lost`, value: String(totals.gamesLost) },
        { isSelected: false, label: t`Clean`, value: String(totals.cleanWins) },
        { isSelected: false, label: t`Hardcore`, value: String(totals.hardcoreWins) }
    ];

    return (
        <View style={styles.container}>
            <HistorySectionTitle>
                <Trans>Your progress</Trans>
            </HistorySectionTitle>

            <View style={styles.box}>
                {cells.map((cell, index) => (
                    <HistoryProgressBoxCell
                        index={index}
                        key={cell.label}
                        label={cell.label}
                        isSelected={cell.isSelected}
                        value={cell.value}
                    />
                ))}
            </View>
        </View>
    );
};
