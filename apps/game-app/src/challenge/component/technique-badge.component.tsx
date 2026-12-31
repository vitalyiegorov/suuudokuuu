import { useLingui } from "@lingui/react";
import { AppText } from "@suuudokuuu/ui";

import { techniqueLabelsConstant } from "../../@generic/constant/technique-labels.constant.ts";

import { ChallengeRaceBadgeFrame } from "./challenge-race-badge-frame.component.tsx";
import { ChallengeRaceBadgeLabel } from "./challenge-race-badge-label.component.tsx";
import { TechniqueGlyph } from "./technique-glyph.component.tsx";

import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

const GlyphGap = 1.5;
const GlyphSize = 15;

interface Props {
  readonly detail: string;
  readonly technique: SolutionTechniqueEnum;
  readonly testID: string;
}

export const TechniqueBadge = ({ detail, technique, testID }: Props) => {
  const { _ } = useLingui();

  return (
    <ChallengeRaceBadgeFrame testID={testID}>
      <TechniqueGlyph gap={GlyphGap} size={GlyphSize} technique={technique} />
      <ChallengeRaceBadgeLabel>{_(techniqueLabelsConstant[technique])}</ChallengeRaceBadgeLabel>
      <AppText variant="overline">{detail}</AppText>
    </ChallengeRaceBadgeFrame>
  );
};
