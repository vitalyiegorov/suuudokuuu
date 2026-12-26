import { useLingui } from '@lingui/react/macro';

import { CollapsibleChromePage } from '../../chrome/component/collapsible-chrome-page.component.tsx';
import { ScreenChromeWashAlphaContext } from '../../chrome/context/screen-chrome-wash-alpha.context.ts';
import { HistoryOverview } from '../component/history-overview.component.tsx';
import { HistoryScreenSelectorsEnum } from '../enum/history-screen-selectors.enum.ts';
import { useCompletedGames } from '../hook/use-completed-games.hook.ts';
import { useDifficultyStats } from '../hook/use-difficulty-stats.hook.ts';
import { usePlayerStats } from '../hook/use-player-stats.hook.ts';
import { HistoryScreenStyles } from '../style/history-screen.style.ts';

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
                testID={HistoryScreenSelectorsEnum.Root}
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
