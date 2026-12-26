import { HintRegionKindEnum, StepScriptStepKindEnum, buildStepScriptState, getCellKey, getHintRegion } from '@suuudokuuu/field-core';
import { TECHNIQUE_NAMES, ForcingOutcomeKindEnum, SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { isDefined } from '@rnw-community/shared';

import { HouseEvidence } from '../class/house-evidence.class.ts';
import { PlacementLesson } from '../class/placement-lesson.class.ts';
import { emptyStepState } from '../constant/empty-step-state.constant.ts';

import { cellName } from './cell-name.util.ts';
import { joinNumbers } from './join-numbers.util.ts';
import { unitName } from './unit-name.util.ts';
import { unitNumber } from './unit-number.util.ts';

import type { HintPageInterface } from '../interface/hint-page.interface.ts';
import type {
    FieldSnapshotInterface,
    StepScriptCandidateInterface,
    StepScriptInterface,
    StepScriptStateInterface,
    StepScriptStepType
} from '@suuudokuuu/field-core';
import type { CellInterface, Sudoku } from '@suuudokuuu/generator';
import type { ForcingOutcomeType } from '@suuudokuuu/techniques';

const describeBranchElimination = ({ kind }: ForcingOutcomeType) =>
    kind === ForcingOutcomeKindEnum.COMMON_ELIMINATIONS || kind === ForcingOutcomeKindEnum.COMMON_PLACEMENT
        ? 'The trials rule out'
        : 'The conflict rules out';

const describeLineElimination = (
    { technique, cells, values }: StepScriptStepType['narration'],
    eliminations: readonly StepScriptCandidateInterface[]
) => {
    const [firstCell] = cells;
    const [value] = values;
    const isPointing = technique === SolutionTechniqueEnum.PointingPair || technique === SolutionTechniqueEnum.PointingTriple;
    if (
        (!isPointing && technique !== SolutionTechniqueEnum.BoxLineReduction) ||
        !isDefined(firstCell) ||
        values.length !== 1 ||
        !isDefined(value) ||
        eliminations.some(elimination => elimination.value !== value)
    ) {
        return null;
    }
    const box = { kind: HintRegionKindEnum.BOX, number: unitNumber(firstCell, HintRegionKindEnum.BOX) };
    const kind = cells.every(cell => cell.y === firstCell.y) ? HintRegionKindEnum.ROW : HintRegionKindEnum.COLUMN;
    const line = { kind, number: unitNumber(firstCell, kind) };
    if (!isPointing) {
        return {
            region: box,
            text: `${unitName(line)}'s ${value} must go in ${unitName(box)}, so cross out the other ${value}s there.`,
            pointing: null
        };
    }

    return {
        region: line,
        text: `Cross out the ${value}s in ${unitName(line)} outside ${unitName(box)}.`,
        pointing: { box, line, value }
    };
};

const describeHouseElimination = (pattern: StepScriptStepType | undefined, eliminations: readonly StepScriptCandidateInterface[]) => {
    if (pattern?.kind !== StepScriptStepKindEnum.RevealCandidates) {
        return null;
    }

    const { technique, values, unitCells } = pattern.narration;
    if (!isDefined(unitCells)) {
        return describeLineElimination(pattern.narration, eliminations);
    }

    const unit = getHintRegion(unitCells);
    if (!isDefined(unit)) {
        return null;
    }

    const isHidden = [SolutionTechniqueEnum.HiddenPair, SolutionTechniqueEnum.HiddenTriple, SolutionTechniqueEnum.HiddenQuad].includes(
        technique
    );
    const digits = joinNumbers(values);
    const text = isHidden
        ? `In ${unitName(unit)}, ${digits} go here. Cross out the rest.`
        : `These cells need ${digits}. Cross them out elsewhere in ${unitName(unit)}.`;

    return { region: null, text, pointing: null };
};

const buildEliminationPage = (
    script: StepScriptInterface,
    strike: Extract<StepScriptStepType, { kind: StepScriptStepKindEnum.StrikeCandidates }>,
    field: readonly CellInterface[]
) => {
    const strikeIndex = script.steps.indexOf(strike);
    const revealIndex = script.steps.findLastIndex(
        (step, index) => index < strikeIndex && step.kind === StepScriptStepKindEnum.RevealCandidates
    );
    const patternState = buildStepScriptState(
        { ...script, steps: script.steps.slice(revealIndex, strikeIndex + 1) },
        strikeIndex - revealIndex
    );
    const description = describeHouseElimination(script.steps.at(revealIndex), strike.eliminations);
    const region = description?.region ?? patternState.hintRegion;
    const [firstElimination] = strike.eliminations;
    const destination = getHintRegion(strike.narration.cells);
    const destinationName = isDefined(destination) ? ` in ${unitName(destination)}` : '';
    const removed =
        strike.eliminations.length === 1 && isDefined(firstElimination)
            ? `${firstElimination.value} in ${cellName(firstElimination.cell)}`
            : `the crossed digits${destinationName}`;
    const precedingStep = script.steps.at(revealIndex - 1);
    const crossed = strike.eliminations.length === 1 ? removed : `${strike.narration.values.join(', ')} in the crossed spots`;
    const fallback =
        precedingStep?.kind === StepScriptStepKindEnum.SHOW_BRANCH
            ? `${describeBranchElimination(precedingStep.branch.outcome)} ${removed}.`
            : `${TECHNIQUE_NAMES[strike.narration.technique]} rules out ${crossed}.`;
    const text = description?.text ?? fallback;
    const pointing = description?.pointing;
    const eliminated = strike.eliminations.map(({ cell, value }) => `${value} at ${cellName(cell)}`).join(', ');
    const effect: HintPageInterface = {
        region: region?.kind === HintRegionKindEnum.CELL ? null : region,
        stepState: patternState,
        text,
        announcement: `${text} Cross out ${eliminated}.`
    };
    if (!isDefined(pointing)) {
        return { effect };
    }

    const { box, line, value } = pointing;
    const marks = new HouseEvidence(
        field.filter(cell => !patternState.patternCellKeys.has(getCellKey(cell))),
        value,
        box
    );
    const ruledOut = marks.ruledOutCells.map(cellName).join(', ');
    const evidenceText = `In ${unitName(box)}, the ${value} must go in ${unitName(line)}.`;
    const evidence: HintPageInterface = {
        region: box,
        stepState: {
            ...patternState,
            patternCellKeys: new Set([...patternState.patternCellKeys, ...marks.patternCellKeys]),
            eliminatedCandidates: marks.eliminatedCandidates
        },
        text: evidenceText,
        announcement: marks.ruledOutCells.length > 0 ? `${evidenceText} Crossed cells are ${ruledOut}.` : evidenceText
    };

    return { evidence, effect };
};

const takeFirst = <T>(items: readonly T[]): T => {
    const [first] = items;

    if (!isDefined(first)) {
        throw new RangeError('A hint step needs at least one item');
    }

    return first;
};

const describeBranchOutcome = (outcome: ForcingOutcomeType): string => {
    switch (outcome.kind) {
        case ForcingOutcomeKindEnum.COMMON_PLACEMENT:
            return `forces ${outcome.value} in ${cellName(outcome.cell)}`;
        case ForcingOutcomeKindEnum.COMMON_ELIMINATIONS: {
            const elimination = takeFirst(outcome.eliminations);

            return `rules out ${elimination.value} in ${cellName(elimination.cell)}`;
        }
        case ForcingOutcomeKindEnum.EMPTY_CELL:
            return `leaves no digit for ${cellName(outcome.cell)}`;
        case ForcingOutcomeKindEnum.NO_POSITION: {
            const region = getHintRegion(outcome.unitCells);

            return `leaves no place for ${outcome.value} in ${isDefined(region) ? unitName(region) : `row ${takeFirst(outcome.unitCells).y + 1}`}`;
        }
        case ForcingOutcomeKindEnum.ASSIGNMENT_CONFLICT:
        default:
            return `gives ${cellName(outcome.cell)} two digits`;
    }
};

const buildWitnessPage = (
    step: Extract<StepScriptStepType, { kind: StepScriptStepKindEnum.SHOW_CHAIN | StepScriptStepKindEnum.SHOW_BRANCH }>,
    stepState: StepScriptStateInterface
): HintPageInterface => {
    if (step.kind === StepScriptStepKindEnum.SHOW_CHAIN) {
        const first = takeFirst(step.chain);
        const last = step.chain.at(-1) ?? first;
        const commonUnit = getHintRegion([first.cell, last.cell]);
        const text = isDefined(commonUnit)
            ? `At least one linked end in ${unitName(commonUnit)} is right.`
            : `The links force ${first.value} in row ${first.cell.y + 1} or ${last.value} in row ${last.cell.y + 1}.`;

        return { region: null, stepState, text, announcement: text };
    }

    const { assumption, outcome } = step.branch;
    const cause = `Trying ${assumption.value} in ${cellName(assumption.cell)}`;
    const text = `${cause} ${describeBranchOutcome(outcome)}.`;

    return { region: null, stepState, text, announcement: text };
};

const explainPointingResult = (result: HintPageInterface, effect: HintPageInterface): HintPageInterface => {
    const { eliminatedCandidates } = effect.stepState;
    const { region, target } = result;
    const line = effect.region;
    const resultDigit = result.stepState.placedValues.values().next().value;
    const explainsResult =
        isDefined(region) &&
        isDefined(target) &&
        isDefined(line) &&
        isDefined(resultDigit) &&
        region.kind !== line.kind &&
        unitNumber(target, line.kind) !== line.number &&
        [...eliminatedCandidates.values()].some(digits => digits.includes(resultDigit));
    const text = explainsResult
        ? `So ${unitName(region)}'s ${resultDigit} can't be in ${unitName(line)}. Only this cell is left.`
        : result.text;
    const announcement = explainsResult
        ? `${text} ${effect.announcement.slice(effect.text.length + 1)} Place the digit at ${cellName(target)}.`
        : `${effect.announcement} ${result.announcement}`;

    return {
        ...result,
        text,
        stepState: { ...result.stepState, eliminatedCandidates, patternCellKeys: emptyStepState.patternCellKeys },
        announcement
    };
};

export const getHintLesson = (
    script: StepScriptInterface | null,
    sudoku: Sudoku,
    earlierEliminations: FieldSnapshotInterface['eliminatedCandidates']
): readonly HintPageInterface[] => {
    if (!isDefined(script)) {
        return [];
    }
    const { steps, placement } = script;
    const placementLesson = isDefined(placement) ? new PlacementLesson(script, placement) : null;
    if (isDefined(placementLesson) && steps.length === 2) {
        return placementLesson.buildSingleLesson(sudoku.Field);
    }
    const field = sudoku.Field.flat();
    const walkthrough = steps.flatMap<{ effect: HintPageInterface; evidence?: HintPageInterface }>((step, index) => {
        if (step.kind === StepScriptStepKindEnum.SHOW_CHAIN || step.kind === StepScriptStepKindEnum.SHOW_BRANCH) {
            return [{ effect: buildWitnessPage(step, buildStepScriptState(script, index)) }];
        }

        return step.kind === StepScriptStepKindEnum.StrikeCandidates ? [buildEliminationPage(script, step, field)] : [];
    });
    const result = placementLesson?.buildResultPage(sudoku, earlierEliminations);
    const combineResult = isDefined(result) && isDefined(walkthrough.at(-1)?.evidence);

    return [
        ...walkthrough.flatMap(({ evidence, effect }, index) => {
            if (!isDefined(evidence)) {
                return [effect];
            }
            const resultPage = combineResult && index === walkthrough.length - 1 ? explainPointingResult(result, effect) : effect;

            return [evidence, resultPage];
        }),
        ...(isDefined(result) && !combineResult ? [result] : [])
    ];
};
