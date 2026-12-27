import { Trans, useLingui } from '@lingui/react/macro';
import { getDayNumber, getDayStreak } from '@suuudokuuu/progress';
import { View } from 'react-native';

import { isNotEmptyArray, isPositiveNumber } from '@rnw-community/shared';

import { useTimerText } from '../../@generic/hook/use-timer-text.hook.ts';
import { HistoryMissingValueText } from '../constant/history-missing-value-text.constant.ts';
import { HistoryProgressBoxStyles as styles } from '../style/history-progress-box.style.ts';
import { historyGetWinRate } from '../util/history-get-win-rate.util.ts';

import { HistoryProgressBoxCell } from './history-progress-box-cell.component.tsx';
import { HistorySectionTitle } from './history-section-title.component.tsx';

import type { DifficultyStatsType } from '@suuudokuuu/progress';

const historyGetTotals = (histories: readonly DifficultyStatsType[], playedDayNumbers: readonly number[]) => {
    const gamesCompleted = histories.reduce((total, history) => total + history.gamesCompleted, 0);
    const gamesWon = histories.reduce((total, history) => total + history.gamesWon, 0);
    const gamesLost = histories.reduce((total, history) => total + history.gamesLost, 0);
    const cleanWins = histories.reduce((total, history) => total + history.gamesWonWithoutMistakes, 0);
    const hardcoreWins = histories.reduce((total, history) => total + history.hardcoreWon, 0);
    const bestScore = histories.reduce((best, history) => Math.max(best, history.bestScore), 0);
    const bestTimes = histories.map(history => history.bestTime).filter(isPositiveNumber);
    const bestTime = isNotEmptyArray(bestTimes) ? Math.min(...bestTimes) : 0;
    const averageTimeTotal = histories.reduce((total, history) => total + history.averageTime * history.gamesWon, 0);
    const averageTime = isPositiveNumber(gamesWon) ? averageTimeTotal / gamesWon : 0;
    const dayStreak = getDayStreak(playedDayNumbers, getDayNumber(Date.now()));
    const winRate = historyGetWinRate(gamesWon, gamesCompleted);

    return {
        averageTime,
        bestScore,
        bestTime,
        cleanWins,
        dayStreak,
        gamesCompleted,
        gamesLost,
        hardcoreWins,
        winRate
    };
};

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
