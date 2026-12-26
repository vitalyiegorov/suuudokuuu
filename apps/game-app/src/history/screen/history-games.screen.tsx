import { useLingui } from '@lingui/react/macro';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { getDifficultyMessage } from '../../@generic/util/get-difficulty-message.util.ts';
import { CollapsibleChromePage } from '../../chrome/component/collapsible-chrome-page.component.tsx';
import { HistoryGamesList } from '../component/history-games-list.component.tsx';
import { HistoryGamesSummaryBand } from '../component/history-games-summary-band.component.tsx';
import { HistoryGamesScreenSelectorsEnum } from '../enum/history-games-screen-selectors.enum.ts';
import { useCompletedGames } from '../hook/use-completed-games.hook.ts';
import { useDifficultyStats } from '../hook/use-difficulty-stats.hook.ts';
import { HistoryGamesScreenStyles as styles } from '../style/history-games-screen.style.ts';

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
        <CollapsibleChromePage
            contentContainerStyle={styles.scrollViewContainer}
            testID={HistoryGamesScreenSelectorsEnum.Root}
            title={title}
        >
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
