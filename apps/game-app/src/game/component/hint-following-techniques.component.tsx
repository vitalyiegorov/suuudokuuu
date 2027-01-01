import { useLingui } from "@lingui/react/macro";
import { HintLevelEnum } from "@suuudokuuu/field-core";
import { CompactMaxFontSizeMultiplierConstant } from "@suuudokuuu/theme";
import { AppText } from "@suuudokuuu/ui";

import { isEmptyArray } from "@rnw-community/shared";

import { techniqueLabelsConstant } from "../../@generic/constant/technique-labels.constant.ts";
import { i18nIsRightToLeftLocale } from "../../@generic/util/i18n-is-right-to-left-locale.util.ts";
import { HintStepNarrationSelectorsEnum } from "../enum/hint-step-narration-selectors.enum.ts";
import { useGameSnapshot } from "../hook/use-game-snapshot.hook.ts";

import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

interface Props {
  readonly technique: SolutionTechniqueEnum;
}

export const HintFollowingTechniques = ({ technique }: Props) => {
  const { i18n } = useLingui();
  const { hintLevel, stepIndex, stepScript } = useGameSnapshot();

  const remainingSteps =
    stepScript?.steps.slice(hintLevel === HintLevelEnum.WALKTHROUGH ? stepIndex : 0) ?? [];
  const followingTechniques = [
    ...new Set(remainingSteps.map((step) => step.narration.technique)),
  ].filter((remainingTechnique) => remainingTechnique !== technique);
  const arrow = i18nIsRightToLeftLocale(i18n.locale) ? "←" : "→";

  if (isEmptyArray(followingTechniques)) {
    return null;
  }

  return (
    <AppText
      maxFontSizeMultiplier={CompactMaxFontSizeMultiplierConstant}
      numberOfLines={2}
      testID={HintStepNarrationSelectorsEnum.TECHNIQUE_CHAIN}
      tone="hint"
      variant="caption"
    >
      {followingTechniques
        .map(
          (followingTechnique) => `${arrow} ${i18n._(techniqueLabelsConstant[followingTechnique])}`,
        )
        .join(" ")}
    </AppText>
  );
};
