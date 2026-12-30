import { Trans, useLingui } from "@lingui/react/macro";
import { defaultScoringConfig } from "@suuudokuuu/progress";
import { AppText } from "@suuudokuuu/ui";

import { CollapsibleChromePage } from "../../chrome/component/collapsible-chrome-page.component.tsx";
import { ScoringAssists } from "../component/scoring-assists.component.tsx";
import { ScoringBaseScore } from "../component/scoring-base-score.component.tsx";
import { ScoringCompletionBonuses } from "../component/scoring-completion-bonuses.component.tsx";
import { ScoringMistakesBonus } from "../component/scoring-mistakes-bonus.component.tsx";
import { ScoringPenalties } from "../component/scoring-penalties.component.tsx";
import { ScoringSection } from "../component/scoring-section.component.tsx";
import { ScoringTips } from "../component/scoring-tips.component.tsx";
import { ScoringScreenSelectorsEnum } from "../enum/scoring-screen-selectors.enum.ts";
import { ScoringScreenStyles as styles } from "../style/scoring-screen.style.ts";

export const ScoringScreen = () => {
  const { t } = useLingui();

  return (
    <CollapsibleChromePage
      contentContainerStyle={styles.scrollViewContent}
      testID={ScoringScreenSelectorsEnum.Root}
      title={t`How scoring works`}
    >
      <AppText tone="hint">
        <Trans>
          Score is calculated for each correct cell placement based on difficulty, bonuses, and
          penalties.
        </Trans>
      </AppText>
      <ScoringBaseScore />
      <ScoringMistakesBonus />
      <ScoringCompletionBonuses />
      <ScoringPenalties />
      <ScoringAssists />
      <ScoringSection title={t`Minimum score`}>
        <AppText>
          <Trans>No matter how many penalties, you always earn at least</Trans>{" "}
          <AppText style={styles.value} variant="label">
            {defaultScoringConfig.correctMinValue}
          </AppText>{" "}
          <Trans>points per correct placement.</Trans>
        </AppText>
      </ScoringSection>
      <ScoringTips />
    </CollapsibleChromePage>
  );
};
