import { useLingui } from "@lingui/react/macro";
import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";
import { AppChip, AppText } from "@suuudokuuu/ui";
import { View } from "react-native";

import { techniqueLabelsConstant } from "../../@generic/constant/technique-labels.constant.ts";
import { ReplayTechniqueSelectorsEnum } from "../enum/replay-technique-selectors.enum.ts";
import { ReplayTechniqueStyles as styles } from "../style/replay-technique.style.ts";

import type { MoveClassificationInterface } from "@suuudokuuu/techniques";

interface Props {
  readonly classification: MoveClassificationInterface | null;
  readonly isHinted: boolean;
}

export const ReplayTechnique = ({ classification, isHinted }: Props) => {
  const { i18n, t } = useLingui();
  let content = null;

  if (classification !== null) {
    const techniqueLabel = i18n._(techniqueLabelsConstant[classification.technique]);
    const tone = classification.technique === SolutionTechniqueEnum.Guess ? "danger" : "primary";

    content = (
      <>
        <AppText
          numberOfLines={1}
          style={styles.text}
          testID={ReplayTechniqueSelectorsEnum.Technique}
          tone={tone}
          variant="captionStrong"
        >
          {`${techniqueLabel} ${classification.value}`}
        </AppText>
        {isHinted ? (
          <AppChip
            text={t`via hint`}
            textTestID={ReplayTechniqueSelectorsEnum.HintBadge}
            tone="hint"
          />
        ) : null}
      </>
    );
  }

  return <View style={styles.container}>{content}</View>;
};
