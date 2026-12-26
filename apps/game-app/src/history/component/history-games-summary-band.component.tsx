import { useLingui } from '@lingui/react/macro';
import { AppMetricStrip, AppMetricStripSeparator } from '@suuudokuuu/ui';
import { View } from 'react-native';

import { useTimerText } from '../../@generic/hook/use-timer-text.hook.ts';
import { HistoryMissingValueText } from '../constant/history-missing-value-text.constant.ts';
import { HistoryGamesSummaryBandSelectorsEnum } from '../enum/history-games-summary-band-selectors.enum.ts';
import { HistoryGamesSummaryBandStyles as styles } from '../style/history-games-summary-band.style.ts';
import { historyGetWinRate } from '../util/history-get-win-rate.util.ts';

import { HistoryMetric } from './history-metric.component.tsx';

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

    const hardcoreMetric = <HistoryMetric label={t`Hardcore`} value={String(hardcoreWon)} />;
    const challengesMetric = <HistoryMetric label={t`Challenges`} value={challengesText} />;
    const hasOutcomeRow = hasHardcoreWins && hasChallenges;
    const separator = <AppMetricStripSeparator style={styles.separator} />;

    return (
        <View style={styles.container} testID={HistoryGamesSummaryBandSelectorsEnum.Root}>
            <AppMetricStrip style={styles.strip}>
                <HistoryMetric label={t`Win rate`} value={winRateText} />
                {separator}
                <HistoryMetric label={t`Best score`} value={bestScoreText} />
                {separator}
                <HistoryMetric label={t`Best time`} value={bestTimeValueText} />
                {separator}
                <HistoryMetric label={t`Average`} value={averageTimeText} />
            </AppMetricStrip>

            <AppMetricStrip style={styles.strip}>
                <HistoryMetric label={t`Won`} value={String(gamesWon)} />
                {separator}
                <HistoryMetric label={t`Lost`} value={String(gamesLost)} />
                {separator}
                <HistoryMetric label={t`Clean`} value={String(gamesWonWithoutMistakes)} />
                {hasHardcoreWins !== hasChallenges && (
                    <>
                        {separator}
                        {hasHardcoreWins ? hardcoreMetric : challengesMetric}
                    </>
                )}
            </AppMetricStrip>

            {hasOutcomeRow ? (
                <AppMetricStrip style={styles.strip}>
                    {hardcoreMetric}
                    {separator}
                    {challengesMetric}
                </AppMetricStrip>
            ) : null}
        </View>
    );
};
