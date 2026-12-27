import { Trans, useLingui } from '@lingui/react/macro';
import { View } from 'react-native';

import { useTimerText } from '../../../@generic/hooks/use-timer-text.hook.ts';
import { HistoryMissingValueText } from '../../constants/history-missing-value-text.constant.ts';
import { historyGetTotals } from '../../utils/history-get-totals.util.ts';
import { HistoryProgressBoxCell } from '../history-progress-box-cell/history-progress-box-cell.tsx';
import { HistorySectionTitle } from '../history-section-title/history-section-title.tsx';

import { HistoryProgressBoxStyles as styles } from './history-progress-box.styles.ts';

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
