import { useLingui } from "@lingui/react/macro";
import { AppChip } from "@suuudokuuu/ui";
import { View } from "react-native";

import { TechniqueBadge } from "../../challenge/component/technique-badge.component.tsx";
import { ReplayTechniqueSelectorsEnum } from "../enum/replay-technique-selectors.enum.ts";
import { ReplayTechniqueStyles as styles } from "../style/replay-technique.style.ts";

import type { MoveClassificationInterface } from "@suuudokuuu/techniques";

interface Props {
  readonly classification: MoveClassificationInterface | null;
  readonly isHinted: boolean;
}

export const ReplayTechnique = ({ classification, isHinted }: Props) => {
  const { t } = useLingui();

  return (
    <View style={styles.container}>
      {classification === null ? null : (
        <>
          <TechniqueBadge
            detail={String(classification.value)}
            technique={classification.technique}
            testID={ReplayTechniqueSelectorsEnum.Technique}
          />
          {isHinted ? (
            <AppChip
              text={t`via hint`}
              textTestID={ReplayTechniqueSelectorsEnum.HintBadge}
              tone="hint"
            />
          ) : null}
        </>
      )}
    </View>
  );
};
