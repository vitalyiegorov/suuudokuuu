import { Trans, useLingui } from '@lingui/react/macro';
import { View } from 'react-native';

import { isDefined } from '@rnw-community/shared';

import { Difficulties } from '../../@generic/constant/difficulties.constant.ts';
import { HistoryOverviewStyles as styles } from '../style/history-overview.style.ts';
import { historyGetSeProfile } from '../util/history-get-se-profile.util.ts';

import { HistoryDifficultyUnplayed } from './history-difficulty-unplayed.component.tsx';
import { HistoryDifficulty } from './history-difficulty.component.tsx';
import { HistoryEmptyState } from './history-empty-state.component.tsx';
import { HistoryProgressBox } from './history-progress-box.component.tsx';
import { HistorySectionTitle } from './history-section-title.component.tsx';
import { HistorySolverProfile } from './history-solver-profile.component.tsx';
import { HistoryTechniques } from './history-techniques.component.tsx';

import type { CompletedGameType, DifficultyStatsType } from '@suuudokuuu/progress';
import type { SolutionTechniqueEnum } from '@suuudokuuu/techniques';

interface Props {
    readonly completedGames: readonly CompletedGameType[];
    readonly difficultyStats: readonly DifficultyStatsType[];
    readonly playedDayNumbers: readonly number[];
    readonly techniqueUsageCounts: Partial<Record<SolutionTechniqueEnum, number>>;
}

export const HistoryOverview = ({ completedGames, difficultyStats, playedDayNumbers, techniqueUsageCounts }: Props) => {
    const { t } = useLingui();
    const playedStats = difficultyStats.filter(stats => stats.gamesCompleted > 0);

    if (playedStats.length === 0) {
        return <HistoryEmptyState message={t`Your stats will build as you finish puzzles.`} title={t`No stats yet`} />;
    }

    const seProfile = historyGetSeProfile(difficultyStats, completedGames);

    return (
        <View style={styles.container}>
            <HistoryTechniques techniqueUsageCounts={techniqueUsageCounts} />

            <HistoryProgressBox difficultyStats={difficultyStats} playedDayNumbers={playedDayNumbers} />

            <View style={styles.difficultySection}>
                <HistorySectionTitle>
                    <Trans>Difficulty</Trans>
                </HistorySectionTitle>

                <View>
                    {Difficulties.map(difficulty => {
                        const stats = playedStats.find(played => played.difficulty === difficulty);

                        return isDefined(stats) ? (
                            <HistoryDifficulty key={difficulty} stats={stats} />
                        ) : (
                            <HistoryDifficultyUnplayed difficulty={difficulty} key={difficulty} />
                        );
                    })}
                </View>
            </View>

            <HistorySolverProfile completedGames={completedGames} profile={seProfile} />
        </View>
    );
};
