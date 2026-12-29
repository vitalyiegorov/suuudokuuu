import { useLingui } from "@lingui/react/macro";

import { isDefined } from "@rnw-community/shared";

import { CollapsibleChromePage } from "../../chrome/component/collapsible-chrome-page.component.tsx";
import { ScreenChromeWashAlphaContext } from "../../chrome/context/screen-chrome-wash-alpha.context.ts";
import { HistoryOverview } from "../component/history-overview.component.tsx";
import { HistoryScreenSelectorsEnum } from "../enum/history-screen-selectors.enum.ts";
import { useHistoryOverview } from "../hook/use-history-overview.hook.ts";
import { HistoryScreenStyles } from "../style/history-screen.style.ts";

const HistoryScreenHeaderWashAlpha = 1;

export const HistoryScreen = () => {
  const { t } = useLingui();
  const overview = useHistoryOverview();

  return (
    <ScreenChromeWashAlphaContext value={HistoryScreenHeaderWashAlpha}>
      <CollapsibleChromePage
        contentContainerStyle={HistoryScreenStyles.scrollViewContainer}
        testID={HistoryScreenSelectorsEnum.Root}
        title={t`Statistics`}
      >
        {isDefined(overview) ? (
          <HistoryOverview
            completedGames={overview.completedGames}
            difficultyStats={overview.difficultyStats}
            playedDayNumbers={overview.playerStats.playedDayNumbers}
            techniqueUsageCounts={overview.playerStats.techniqueUsageCounts}
          />
        ) : null}
      </CollapsibleChromePage>
    </ScreenChromeWashAlphaContext>
  );
};
