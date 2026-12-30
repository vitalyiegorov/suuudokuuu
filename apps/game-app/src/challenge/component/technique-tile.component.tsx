import { useLingui } from "@lingui/react";
import { AppTile } from "@suuudokuuu/ui";

import { techniqueLabelsConstant } from "../../@generic/constant/technique-labels.constant.ts";

import { TechniqueGlyph } from "./technique-glyph.component.tsx";

import type { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

const GlyphSize = 33;
const GlyphGap = 3;

interface Props {
  readonly count: number;
  readonly technique: SolutionTechniqueEnum;
  readonly testID: string;
}

export const TechniqueTile = ({ count, technique, testID }: Props) => {
  const { _ } = useLingui();

  return (
    <AppTile count={count} label={_(techniqueLabelsConstant[technique])} testID={testID}>
      <TechniqueGlyph gap={GlyphGap} size={GlyphSize} technique={technique} />
    </AppTile>
  );
};
