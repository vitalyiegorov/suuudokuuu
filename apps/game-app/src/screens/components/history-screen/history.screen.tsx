import { useLingui } from '@lingui/react/macro';

import { CollapsibleChromePage } from '../../../@generic/components/collapsible-chrome-page/collapsible-chrome-page.tsx';
import { ScreenChromeWashAlphaContext } from '../../../@generic/components/screen-chrome-theme-provider/context/screen-chrome-wash-alpha.context.ts';
import { HistoryOverview } from '../../../history/components/history-overview/history-overview.tsx';
import { useCompletedGames } from '../../../history/query/use-completed-games.query.ts';
import { useDifficultyStats } from '../../../history/query/use-difficulty-stats.query.ts';
import { usePlayerStats } from '../../../history/query/use-player-stats.query.ts';

import { HistoryScreenSelectors } from './history-screen.selectors.ts';
import { HistoryScreenStyles } from './history-screen.styles.ts';

const HistoryScreenHeaderWashAlpha = 1;

export const HistoryScreen = () => {
    const { t } = useLingui();
    const difficultyStats = useDifficultyStats();
    const completedGames = useCompletedGames();
    const { playedDayNumbers, techniqueUsageCounts } = usePlayerStats();

    return (
        <ScreenChromeWashAlphaContext value={HistoryScreenHeaderWashAlpha}>
            <CollapsibleChromePage
                contentContainerStyle={HistoryScreenStyles.scrollViewContainer}
                testID={HistoryScreenSelectors.Root}
                title={t`Statistics`}
            >
                <HistoryOverview
                    completedGames={completedGames}
                    difficultyStats={difficultyStats}
                    playedDayNumbers={playedDayNumbers}
                    techniqueUsageCounts={techniqueUsageCounts}
                />
            </CollapsibleChromePage>
        </ScreenChromeWashAlphaContext>
    );
};
