import { ForcingOutcomeKindEnum } from '@suuudokuuu/techniques';

import { isDefined } from '@rnw-community/shared';

import { StepScriptStepKindEnum } from '../enum/step-script-step-kind.enum.ts';

import type { StepScriptStepType } from '../type/step-script-step.type.ts';
import type { CellInterface } from '@suuudokuuu/generator';

export const getWitnessCells = (step: StepScriptStepType): CellInterface[] => {
    if (step.kind === StepScriptStepKindEnum.SHOW_CHAIN) {
        return [step.chain[0], step.chain.at(-1)].filter(isDefined).map(candidate => candidate.cell);
    }

    if (step.kind !== StepScriptStepKindEnum.SHOW_BRANCH) {
        return [];
    }

    const { assumption, outcome } = step.branch;

    return [
        assumption.cell,
        ...step.outcomeCells,
        ...step.outcomeCandidates.map(candidate => candidate.cell),
        ...(outcome.kind === ForcingOutcomeKindEnum.COMMON_PLACEMENT ? [outcome.cell] : [])
    ];
};
