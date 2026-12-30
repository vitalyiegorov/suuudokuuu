import { Trans, useLingui } from "@lingui/react/macro";
import { defaultScoringConfig } from "@suuudokuuu/progress";
import { AppText } from "@suuudokuuu/ui";

import { ScoringScreenStyles as styles } from "../style/scoring-screen.style.ts";

import { ScoringListItem } from "./scoring-list-item.component.tsx";
import { ScoringSection } from "./scoring-section.component.tsx";

export const ScoringCompletionBonuses = () => {
  const { t } = useLingui();

  return (
    <ScoringSection title={t`Completion bonuses`}>
      <AppText>
        <Trans>Extra points are awarded when your placement completes:</Trans>
      </AppText>
      <ScoringListItem>
        <Trans>Row</Trans>:{" "}
        <AppText style={styles.value} variant="label">
          ×{defaultScoringConfig.lastInRowCoefficientConstant}
        </AppText>{" "}
        <Trans>of current score</Trans>
      </ScoringListItem>
      <ScoringListItem>
        <Trans>Column</Trans>:{" "}
        <AppText style={styles.value} variant="label">
          ×{defaultScoringConfig.lastInColCoefficientConstant}
        </AppText>{" "}
        <Trans>of current score</Trans>
      </ScoringListItem>
      <ScoringListItem>
        <Trans>Box (3×3 cells)</Trans>:{" "}
        <AppText style={styles.value} variant="label">
          ×{defaultScoringConfig.lastInGroupCoefficientConstant}
        </AppText>{" "}
        <Trans>of current score</Trans>
      </ScoringListItem>
      <ScoringListItem>
        <Trans>All of a number (1-9)</Trans>:{" "}
        <AppText style={styles.value} variant="label">
          ×{defaultScoringConfig.lastValueCoefficient}
        </AppText>{" "}
        <Trans>of current score</Trans>
      </ScoringListItem>
    </ScoringSection>
  );
};
