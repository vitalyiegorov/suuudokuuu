import { useLingui } from '@lingui/react/macro';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { CollapsibleChromePage } from '../../../@generic/components/collapsible-chrome-page/collapsible-chrome-page.tsx';
import { getDifficultyMessage } from '../../../@generic/utils/get-difficulty-message.util.ts';
import { HistoryGamesList } from '../../../history/components/history-games-list/history-games-list.tsx';
import { HistoryGamesSummaryBand } from '../../../history/components/history-games-summary-band/history-games-summary-band.tsx';
import { useCompletedGames } from '../../../history/query/use-completed-games.query.ts';
import { useDifficultyStats } from '../../../history/query/use-difficulty-stats.query.ts';

import { HistoryGamesScreenSelectors } from './history-games-screen.selectors.ts';
import { HistoryGamesScreenStyles as styles } from './history-games-screen.styles.ts';

import type { DifficultyEnum } from '@suuudokuuu/generator';

interface Props {
    readonly difficulty: DifficultyEnum;
}

export const HistoryGamesScreen = ({ difficulty }: Props) => {
    const { t } = useLingui();
    const completedGames = useCompletedGames().filter(game => game.difficulty === difficulty);
    const stats = useDifficultyStats().find(difficultyStats => difficultyStats.difficulty === difficulty);

    const difficultyLabel = t(getDifficultyMessage(difficulty));
    const title = t`${difficultyLabel} games`;
    const difficulties = [difficulty];

    return (
        <CollapsibleChromePage contentContainerStyle={styles.scrollViewContainer} testID={HistoryGamesScreenSelectors.Root} title={title}>
            {isDefined(stats) ? <HistoryGamesSummaryBand stats={stats} /> : null}

            <HistoryGamesList
                difficulties={difficulties}
                games={completedGames}
                onSelectDifficulty={emptyFn}
                selectedDifficulty={difficulty}
                showFilters={false}
            />
        </CollapsibleChromePage>
    );
};
