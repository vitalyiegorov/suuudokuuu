import { useLingui } from '@lingui/react/macro';
import { AppMetricStrip } from '@suuudokuuu/ui';
import { View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { useTimerText } from '../../../@generic/hooks/use-timer-text.hook';
import { HistoryMissingValueText } from '../../constants/history-missing-value-text.constant';
import { historyGetWinRate } from '../../utils/history-get-win-rate.util';
import { HistoryMetric } from '../history-metric/history-metric';

import { HistoryGamesSummaryBandSelectors } from './history-games-summary-band.selectors';
import { HistoryGamesSummaryBandStyles as styles } from './history-games-summary-band.styles';

import type { DifficultyStatsType } from '@suuudokuuu/progress';

interface Props {
    readonly stats: DifficultyStatsType;
}

export const HistoryGamesSummaryBand = ({ stats }: Props) => {
    const { t } = useLingui();
    const {
        bestScore,
        bestTime,
        gamesCompleted,
        gamesWon,
        gamesLost,
        averageTime,
        gamesWonWithoutMistakes,
        hardcoreWon,
        challengesWon,
        challengesLost
    } = stats;

    const bestTimeText = useTimerText(bestTime);
    const averageTimeText = useTimerText(averageTime);

    const hasHardcoreWins = hardcoreWon > 0;
    const hasChallenges = challengesWon + challengesLost > 0;
    const winRateText = `${historyGetWinRate(gamesWon, gamesCompleted)}%`;
    const bestScoreText = bestScore > 0 ? String(bestScore) : HistoryMissingValueText;
    const bestTimeValueText = bestTime > 0 ? bestTimeText : HistoryMissingValueText;
    const challengesText = `${challengesWon}/${challengesWon + challengesLost}`;

    const outcomeMetrics = [
        hasHardcoreWins ? <HistoryMetric key="hardcore" label={t`Hardcore`} value={String(hardcoreWon)} /> : null,
        hasChallenges ? <HistoryMetric key="challenges" label={t`Challenges`} value={challengesText} /> : null
    ].filter(isDefined);
    const hasOutcomeRow = outcomeMetrics.length > 1;

    return (
        <View style={styles.container} testID={HistoryGamesSummaryBandSelectors.Root}>
            <AppMetricStrip separatorStyle={styles.separator} style={styles.strip}>
                <HistoryMetric label={t`Win rate`} value={winRateText} />
                <HistoryMetric label={t`Best score`} value={bestScoreText} />
                <HistoryMetric label={t`Best time`} value={bestTimeValueText} />
                <HistoryMetric label={t`Average`} value={averageTimeText} />
            </AppMetricStrip>

            <AppMetricStrip separatorStyle={styles.separator} style={styles.strip}>
                <HistoryMetric label={t`Won`} value={String(gamesWon)} />
                <HistoryMetric label={t`Lost`} value={String(gamesLost)} />
                <HistoryMetric label={t`Clean`} value={String(gamesWonWithoutMistakes)} />
                {hasOutcomeRow ? null : outcomeMetrics}
            </AppMetricStrip>

            {hasOutcomeRow ? (
                <AppMetricStrip separatorStyle={styles.separator} style={styles.strip}>
                    {outcomeMetrics}
                </AppMetricStrip>
            ) : null}
        </View>
    );
};
