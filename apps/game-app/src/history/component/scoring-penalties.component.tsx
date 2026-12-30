import { Trans, useLingui } from "@lingui/react/macro";
import { defaultScoringConfig } from "@suuudokuuu/progress";
import { AppText } from "@suuudokuuu/ui";

import { ScoringScreenStyles as styles } from "../style/scoring-screen.style.ts";

import { ScoringListItem } from "./scoring-list-item.component.tsx";
import { ScoringSection } from "./scoring-section.component.tsx";

export const ScoringPenalties = () => {
  const { t } = useLingui();

  return (
    <ScoringSection title={t`Penalties`}>
      <AppText>
        <Trans>Points are deducted for:</Trans>
      </AppText>
      <ScoringListItem>
        <Trans>Time</Trans>:{" "}
        <AppText style={styles.value} variant="label">
          {defaultScoringConfig.elapsedCoefficient}
        </AppText>{" "}
        <Trans>per second</Trans>
      </ScoringListItem>
      <ScoringListItem>
        <Trans>Mistakes</Trans>:{" "}
        <AppText style={styles.value} variant="label">
          {defaultScoringConfig.mistakesCoefficient}
        </AppText>{" "}
        <Trans>per mistake</Trans>
      </ScoringListItem>
      <AppText>
        <Trans>Penalty formula</Trans>:{" "}
        <AppText style={styles.value} variant="label">
          <Trans>score × coefficient × count</Trans>
        </AppText>
      </AppText>
    </ScoringSection>
  );
};
