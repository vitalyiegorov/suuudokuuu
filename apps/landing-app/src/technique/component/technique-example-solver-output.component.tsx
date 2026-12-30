import { msg } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";

import { isDefined } from "@rnw-community/shared";

import { buildCellList } from "../util/build-cell-list.util.ts";
import { buildEliminationList } from "../util/build-elimination-list.util.ts";

import type { TechniqueExampleCandidateInterface } from "../interface/technique-example-candidate.interface.ts";
import type { TechniqueExampleInterface } from "../interface/technique-example.interface.ts";
import type { I18n } from "@lingui/core";

const buildPlacementText = (
  i18n: I18n,
  { label, value }: TechniqueExampleCandidateInterface,
): string => i18n._(msg`${value} in ${label}`);

interface Props {
  example: TechniqueExampleInterface;
}

export const TechniqueExampleSolverOutput = ({ example }: Props) => {
  const { i18n, t } = useLingui();
  const { eliminations, patternCellLabels, placement } = example;
  const resultTerm = isDefined(placement) ? t`Placement` : t`Eliminations`;
  const resultText = isDefined(placement)
    ? buildPlacementText(i18n, placement)
    : buildEliminationList(i18n, eliminations);

  return (
    <dl className="solver-output">
      <dt className="solver-output__term">{t`Pattern cells`}</dt>
      <dd className="solver-output__description">{buildCellList(i18n, patternCellLabels)}</dd>
      <dt className="solver-output__term">{resultTerm}</dt>
      <dd className="solver-output__description">{resultText}</dd>
    </dl>
  );
};
