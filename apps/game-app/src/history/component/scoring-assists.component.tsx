import { Trans, useLingui } from "@lingui/react/macro";
import { defaultScoringConfig } from "@suuudokuuu/progress";
import { AppText } from "@suuudokuuu/ui";

import { ScoringScreenStyles as styles } from "../style/scoring-screen.style.ts";

import { ScoringListItem } from "./scoring-list-item.component.tsx";
import { ScoringSection } from "./scoring-section.component.tsx";

export const ScoringAssists = () => {
  const { t } = useLingui();
  const minimumHintPenalty = defaultScoringConfig.correctMinValue;

  return (
    <ScoringSection title={t`Assists`}>
      <AppText>
        <Trans>
          An assist is charged once, as a fraction of one plain placement at your difficulty and
          mistake limit:
        </Trans>
      </AppText>
      <ScoringListItem>
        <Trans>Each hint level you reveal</Trans>:{" "}
        <AppText style={styles.value} variant="label">
          ×{defaultScoringConfig.hintCoefficient}
        </AppText>{" "}
        <Trans>of one placement</Trans> (<Trans>minimum {minimumHintPenalty} points</Trans>)
      </ScoringListItem>
      <ScoringListItem>
        <Trans>Undoing a placement</Trans>:{" "}
        <AppText style={styles.value} variant="label">
          ×{defaultScoringConfig.undoCoefficient}
        </AppText>{" "}
        <Trans>of one placement</Trans>
      </ScoringListItem>
      <AppText>
        <Trans>
          Undo also returns the points that the undone placement earned, so replaying the same cell
          can never earn them twice. A hint has up to four levels: the technique and region, the
          pattern cells, the full walkthrough, and placing the digit. Each level is charged when you
          reveal it, so dismissing a hint keeps only the levels you already saw. Undoing a pencil
          mark is always free.
        </Trans>
      </AppText>
      <AppText>
        <Trans>A direct Reveal costs one level only when you apply it.</Trans>
      </AppText>
    </ScoringSection>
  );
};
