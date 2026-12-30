import { useLingui } from "@lingui/react/macro";
import { defaultScoringConfig } from "@suuudokuuu/progress";
import { AppText } from "@suuudokuuu/ui";

import { getDifficultyMessage } from "../../@generic/util/get-difficulty-message.util.ts";
import { ScoringScreenStyles as styles } from "../style/scoring-screen.style.ts";

import { ScoringListItem } from "./scoring-list-item.component.tsx";

import type { DifficultyEnum } from "@suuudokuuu/generator";

interface Props {
  readonly difficulty: DifficultyEnum;
}

export const ScoringDifficultyItem = ({ difficulty }: Props) => {
  const { t } = useLingui();
  const coefficient = defaultScoringConfig.difficultyCoefficients[difficulty];

  return (
    <ScoringListItem>
      {t(getDifficultyMessage(difficulty))}:{" "}
      <AppText style={styles.value} variant="label">
        ×{coefficient}
      </AppText>{" "}
      ={" "}
      <AppText style={styles.value} variant="label">
        {defaultScoringConfig.correctValue * coefficient}
      </AppText>
    </ScoringListItem>
  );
};
