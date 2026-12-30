import { msg } from "@lingui/core/macro";
import {
  HintRegionKindEnum,
  StepScriptStepKindEnum,
  getDeductionRegion,
} from "@suuudokuuu/field-core";
import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";

import { isDefined } from "@rnw-community/shared";

import { getActiveLocale } from "../../i18n/util/get-active-locale.util.ts";
import { localizePageMetadata } from "../../seo/util/localize-page-metadata.util.ts";
import { TECHNIQUE_PAGES } from "../constant/technique-pages.constant.ts";

import { buildCellList } from "./build-cell-list.util.ts";
import { buildEliminationList } from "./build-elimination-list.util.ts";
import { formatCellLabel } from "./format-cell-label.util.ts";
import { renderTechniqueNarration } from "./render-technique-narration.util.ts";

import type { TechniqueExampleInterface } from "../interface/technique-example.interface.ts";
import type { I18n } from "@lingui/core";
import type { HintRegionInterface, StepScriptStepType } from "@suuudokuuu/field-core";

const buildUnitPhrase = (i18n: I18n, { kind, number }: HintRegionInterface): string => {
  if (kind === HintRegionKindEnum.ROW) {
    return i18n._(msg`in row ${number}`);
  }

  return kind === HintRegionKindEnum.COLUMN
    ? i18n._(msg`in column ${number}`)
    : i18n._(msg`in box ${number}`);
};

const buildPatternNarration = (
  i18n: I18n,
  { cells, placement, technique, values }: StepScriptStepType["narration"],
  region: HintRegionInterface | null,
): string => {
  const name = localizePageMetadata(TECHNIQUE_PAGES[technique], getActiveLocale()).title;
  const digits = values.join(i18n._(msg`, `));

  if (isDefined(placement) && isDefined(region)) {
    const cell = formatCellLabel(placement.cell);

    if (technique === SolutionTechniqueEnum.FullHouse) {
      return i18n._(msg`${name}: the only digit missing from the highlighted cells is ${digits}.`);
    }

    if (technique === SolutionTechniqueEnum.NakedSingle) {
      return i18n._(
        msg`${name}: the highlighted cells rule out every digit in ${cell} except ${digits}.`,
      );
    }

    if (technique === SolutionTechniqueEnum.HiddenSingle) {
      const unit = buildUnitPhrase(i18n, region);

      return i18n._(
        msg`${name}: ${unit}, the highlighted cells leave ${digits} only one place, ${cell}.`,
      );
    }
  }

  const cellLabels = buildCellList(i18n, cells.map(formatCellLabel));

  return i18n._(msg`${name}: ${digits} in ${cellLabels}.`);
};

const buildStepNarration = (
  i18n: I18n,
  example: TechniqueExampleInterface,
  step: StepScriptStepType,
): string => {
  if (step.kind === StepScriptStepKindEnum.RevealCandidates) {
    return buildPatternNarration(i18n, step.narration, getDeductionRegion(example.script.steps, 0));
  }

  if (step.kind === StepScriptStepKindEnum.StrikeCandidates) {
    const eliminations = buildEliminationList(i18n, example.eliminations);

    return i18n._(msg`Erase: ${eliminations}.`);
  }

  if (step.kind === StepScriptStepKindEnum.PlaceValue) {
    const { cell, value } = step.placement;
    const cellLabel = formatCellLabel(cell);

    return i18n._(msg`So ${value} goes in ${cellLabel}.`);
  }

  return renderTechniqueNarration(step);
};

export const buildTechniqueNarrations = (
  i18n: I18n,
  example: TechniqueExampleInterface,
): readonly string[] => example.script.steps.map((step) => buildStepNarration(i18n, example, step));
