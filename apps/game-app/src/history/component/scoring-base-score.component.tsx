import { Trans, useLingui } from "@lingui/react/macro";
import { defaultScoringConfig } from "@suuudokuuu/progress";
import { AppText } from "@suuudokuuu/ui";

import { Difficulties } from "../../@generic/constant/difficulties.constant.ts";
import { ScoringScreenStyles as styles } from "../style/scoring-screen.style.ts";

import { ScoringDifficultyItem } from "./scoring-difficulty-item.component.tsx";
import { ScoringSection } from "./scoring-section.component.tsx";

export const ScoringBaseScore = () => {
  const { t } = useLingui();

  return (
    <ScoringSection title={t`Base score`}>
      <AppText>
        <Trans>Each correct placement starts with a base value:</Trans>{" "}
        <AppText style={styles.value} variant="label">
          {defaultScoringConfig.correctValue}
        </AppText>
      </AppText>
      <AppText>
        <Trans>This value is multiplied by the difficulty coefficient:</Trans>
      </AppText>
      {Difficulties.map((difficulty) => (
        <ScoringDifficultyItem difficulty={difficulty} key={difficulty} />
      ))}
    </ScoringSection>
  );
};
