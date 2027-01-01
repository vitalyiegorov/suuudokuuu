import { Trans } from "@lingui/react/macro";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppText } from "@suuudokuuu/ui";

import { HintStepNarrationSelectorsEnum } from "../enum/hint-step-narration-selectors.enum.ts";
import { HintPanelStyles as styles } from "../style/hint-panel.style.ts";
import { gameGetWitnessCandidates } from "../util/game-get-witness-candidates.util.ts";

import type {
  StepScriptBranchStepInterface,
  StepScriptChainStepInterface,
} from "@suuudokuuu/field-core";

interface Props {
  readonly step: StepScriptBranchStepInterface | StepScriptChainStepInterface;
  readonly revealedImplicationCount: number;
}

export const HintLinkProgress = ({ step, revealedImplicationCount }: Props) => {
  const linkCount = gameGetWitnessCandidates(step).length - 1;
  const revealedLinkCount = Math.min(revealedImplicationCount, linkCount);

  if (linkCount === 0) {
    return null;
  }

  return (
    <AppText
      maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
      style={styles.linkProgress}
      testID={HintStepNarrationSelectorsEnum.LINK_PROGRESS}
      tone="hint"
      variant="caption"
    >
      {"· "}
      <Trans>
        Link {revealedLinkCount} of {linkCount}
      </Trans>
    </AppText>
  );
};
