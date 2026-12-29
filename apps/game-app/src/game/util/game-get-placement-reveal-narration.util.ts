import { msg } from "@lingui/core/macro";
import { HintRegionKindEnum, getHintRegion } from "@suuudokuuu/field-core";
import { defaultSudokuConfig } from "@suuudokuuu/generator";
import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { techniqueNarrationFamilyConstant } from "../constant/technique-narration-family.constant.ts";
import { NarrationFamilyEnum } from "../enum/narration-family.enum.ts";

import type { MessageDescriptor } from "@lingui/core";
import type { StepScriptStepType } from "@suuudokuuu/field-core";

type UnitPlacementNarrationType = (value: string, regionNumber: number) => MessageDescriptor;

const getRemainingValueNarration = (value: string): MessageDescriptor =>
  msg`The highlighted cells leave only ${value} for the marked cell.`;

const hiddenSingleNarrations: Partial<Record<HintRegionKindEnum, UnitPlacementNarrationType>> = {
  [HintRegionKindEnum.ROW]: (value, regionNumber) =>
    msg`In row ${regionNumber}, the digit ${value} fits only in the marked cell.`,
  [HintRegionKindEnum.COLUMN]: (value, regionNumber) =>
    msg`In column ${regionNumber}, the digit ${value} fits only in the marked cell.`,
  [HintRegionKindEnum.BOX]: (value, regionNumber) =>
    msg`In box ${regionNumber}, the digit ${value} fits only in the marked cell.`,
};

const fullHouseNarrations: Partial<Record<HintRegionKindEnum, UnitPlacementNarrationType>> = {
  [HintRegionKindEnum.ROW]: (value, regionNumber) =>
    msg`Row ${regionNumber} has one empty cell left, so ${value} goes there.`,
  [HintRegionKindEnum.COLUMN]: (value, regionNumber) =>
    msg`Column ${regionNumber} has one empty cell left, so ${value} goes there.`,
  [HintRegionKindEnum.BOX]: (value, regionNumber) =>
    msg`Box ${regionNumber} has one empty cell left, so ${value} goes there.`,
};

export const gameGetPlacementRevealNarration = (
  step: StepScriptStepType,
  value: string,
): MessageDescriptor => {
  const { cells, technique } = step.narration;
  const unit = cells.length === defaultSudokuConfig.fieldSize ? getHintRegion(cells) : null;
  const family = techniqueNarrationFamilyConstant[technique] ?? NarrationFamilyEnum.LOCKED_SET;

  if (technique === SolutionTechniqueEnum.NakedSingle) {
    return msg`The marked cell sees every highlighted digit except ${value}.`;
  }

  if (
    technique === SolutionTechniqueEnum.HiddenSingle ||
    technique === SolutionTechniqueEnum.FullHouse
  ) {
    const unitNarrations =
      technique === SolutionTechniqueEnum.HiddenSingle
        ? hiddenSingleNarrations
        : fullHouseNarrations;
    const unitNarration =
      unitNarrations[unit?.kind ?? HintRegionKindEnum.CELL] ?? getRemainingValueNarration;

    return unitNarration(value, unit?.number ?? 0);
  }

  if (family === NarrationFamilyEnum.BUG) {
    return msg`Every other empty cell has two candidates, so ${value} must go in the marked cell to avoid a deadly pattern.`;
  }

  if (family === NarrationFamilyEnum.FORCING_CHAIN) {
    return msg`Every possibility in the highlighted cells leads to ${value} in the marked cell.`;
  }

  return getRemainingValueNarration(value);
};
