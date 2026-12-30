import { Plural, Trans, useLingui } from "@lingui/react/macro";
import { defaultScoringConfig } from "@suuudokuuu/progress";
import { AppText } from "@suuudokuuu/ui";

import { ScoringScreenStyles as styles } from "../style/scoring-screen.style.ts";

import { ScoringListItem } from "./scoring-list-item.component.tsx";
import { ScoringSection } from "./scoring-section.component.tsx";

export const ScoringMistakesBonus = () => {
  const { t } = useLingui();

  return (
    <ScoringSection title={t`Max mistakes bonus`}>
      <AppText>
        <Trans>Playing with fewer mistakes allowed gives you a score multiplier:</Trans>
      </AppText>
      <ScoringListItem>
        <Trans>Relaxed</Trans> (<Trans>No limit</Trans>):{" "}
        <AppText style={styles.value} variant="label">
          ×{defaultScoringConfig.maxMistakesCoefficients[99]}
        </AppText>
      </ScoringListItem>
      <ScoringListItem>
        <Trans>Standard</Trans> (<Plural value={3} one="# mistake" other="# mistakes" />
        ):{" "}
        <AppText style={styles.value} variant="label">
          ×{defaultScoringConfig.maxMistakesCoefficients[3]}
        </AppText>
      </ScoringListItem>
      <ScoringListItem>
        <Trans>Hardcore</Trans> (<Plural value={0} one="# mistake" other="# mistakes" />
        ):{" "}
        <AppText style={styles.value} variant="label">
          ×{defaultScoringConfig.maxMistakesCoefficients[0]}
        </AppText>
      </ScoringListItem>
    </ScoringSection>
  );
};
