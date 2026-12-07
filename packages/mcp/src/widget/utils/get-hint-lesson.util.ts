import {
    HintRegionKindEnum,
    StepScriptStepKindEnum,
    buildStepScriptState,
    getCellKey,
    getDeductionRegion,
    getHintRegion
} from '@suuudokuuu/field-core';
import { TECHNIQUE_NAMES, CandidateContext, ForcingOutcomeKindEnum, SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { isDefined } from '@rnw-community/shared';

import { HouseEvidence, cellName, describeHouseElimination, houseKinds, unitName, unitNumber } from '../classes/house-evidence';

import type { HintPageInterface } from '../interfaces/hint-page.interface';
import type {
    FieldSnapshotInterface,
    HintRegionInterface,
    StepScriptCandidateInterface,
    StepScriptInterface,
    StepScriptStateInterface,
    StepScriptStepType
} from '@suuudokuuu/field-core';
import type { CellInterface, Sudoku } from '@suuudokuuu/generator';
import type { ForcingOutcomeType } from '@suuudokuuu/techniques';

const emptyStepState = buildStepScriptState(null, 0);

const buildHiddenEvidence = (
    placement: StepScriptCandidateInterface,
    region: HintRegionInterface,
    evidence: HouseEvidence
): HintPageInterface => {
    const { cell, value } = placement;
    const { eliminatedCandidates, patternCellKeys, ruledOutCells } = evidence;
    const text = evidence.describeWitnesses(value, region);

    return {
        region,
        previewTarget: cell,
        stepState: { ...emptyStepState, patternCellKeys, eliminatedCandidates },
        text,
        announcement: `${text} Crossed cells are ${ruledOutCells.map(cellName).join(', ')}.`
    };
};

const buildPlacementPage = (
    { cell, value }: StepScriptCandidateInterface,
    region: HintRegionInterface | null,
    text: string,
    marks?: HouseEvidence | null
): HintPageInterface => {
    const targetCellKey = getCellKey(cell);

    return {
        region,
        target: cell,
        stepState: {
            ...emptyStepState,
            targetCellKey,
            placedValues: new Map([[targetCellKey, value]]),
            patternCellKeys: marks?.patternCellKeys ?? emptyStepState.patternCellKeys,
            eliminatedCandidates: marks?.eliminatedCandidates ?? emptyStepState.eliminatedCandidates
        },
        text,
        announcement: `${text} The surviving cell is ${cellName(cell)}.`
    };
};

const describeBranchElimination = ({ kind }: ForcingOutcomeType) =>
    kind === ForcingOutcomeKindEnum.COMMON_ELIMINATIONS || kind === ForcingOutcomeKindEnum.COMMON_PLACEMENT
        ? 'The trials rule out'
        : 'The conflict rules out';

const buildEliminationPage = (
    script: StepScriptInterface,
    strike: Extract<StepScriptStepType, { kind: StepScriptStepKindEnum.StrikeCandidates }>,
    strikeIndex: number,
    field: readonly CellInterface[]
) => {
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
        strike.eliminations.length === 1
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
    const marks = new HouseEvidence(field, value, patternState.patternCellKeys, box);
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

const buildResultPage = (
    script: StepScriptInterface,
    placement: StepScriptCandidateInterface,
    sudoku: Sudoku,
    earlierEliminations: FieldSnapshotInterface['eliminatedCandidates']
): HintPageInterface => {
    const { cell, value } = placement;
    const context = CandidateContext.fromSudoku(sudoku).withEliminations(script.eliminations);
    const earlierByCell = new Map(Object.entries(earlierEliminations));
    const targetKey = getCellKey(cell);
    const competingCells = context
        .getBlankCells()
        .filter(
            candidate =>
                context.getCandidates(candidate).includes(value) && !(earlierByCell.get(getCellKey(candidate))?.includes(value) ?? false)
        );
    const houses = houseKinds.map(kind => ({ kind, number: unitNumber(cell, kind) }));
    const survivingHouses = houses.filter(({ kind, number }) =>
        competingCells.every(candidate => getCellKey(candidate) === targetKey || unitNumber(candidate, kind) !== number)
    );
    const revealIndex = script.steps.findLastIndex(step => step.kind === StepScriptStepKindEnum.RevealCandidates);
    const preferred = getDeductionRegion(script.steps, revealIndex);
    const house =
        survivingHouses.find(region => preferred?.kind === region.kind && preferred.number === region.number) ?? survivingHouses.at(0);
    const text = isDefined(house)
        ? `The crossed digits leave ${unitName(house)}'s ${value} here.`
        : `The crossed digits leave only ${value} here in row ${cell.y + 1}.`;
    const marks = isDefined(house) ? new HouseEvidence(sudoku.Field.flat(), value, new Set([targetKey]), house) : null;

    return buildPlacementPage(placement, house ?? null, text, marks);
};

const buildSingleLesson = (
    script: StepScriptInterface,
    field: FieldSnapshotInterface['field'],
    placement: StepScriptCandidateInterface
) => {
    const { steps, technique } = script;
    const region = getDeductionRegion(steps, 0);
    const { value } = placement;
    if (technique === SolutionTechniqueEnum.HiddenSingle && isDefined(region) && region.kind !== HintRegionKindEnum.CELL) {
        const marks = new HouseEvidence(field.flat(), value, new Set([getCellKey(placement.cell)]), region);

        return [
            buildHiddenEvidence(placement, region, marks),
            buildPlacementPage(placement, region, `So ${unitName(region)}'s ${value} can only go here.`, marks)
        ];
    }
    if (technique === SolutionTechniqueEnum.FullHouse && isDefined(region) && region.kind !== HintRegionKindEnum.CELL) {
        return [buildPlacementPage(placement, region, `Only ${value} is missing in ${unitName(region)}.`)];
    }

    const text =
        technique === SolutionTechniqueEnum.Guess
            ? `The solution puts ${value} in ${cellName(placement.cell)}.`
            : `Row ${placement.cell.y + 1}, its column and box leave only ${value} here.`;

    return [buildPlacementPage(placement, null, text)];
};

const describeBranchOutcome = (outcome: ForcingOutcomeType): string => {
    switch (outcome.kind) {
        case ForcingOutcomeKindEnum.COMMON_PLACEMENT:
            return `forces ${outcome.value} in ${cellName(outcome.cell)}`;
        case ForcingOutcomeKindEnum.COMMON_ELIMINATIONS: {
            const [elimination] = outcome.eliminations;

            return `rules out ${elimination.value} in ${cellName(elimination.cell)}`;
        }
        case ForcingOutcomeKindEnum.EMPTY_CELL:
            return `leaves no digit for ${cellName(outcome.cell)}`;
        case ForcingOutcomeKindEnum.NO_POSITION: {
            const region = getHintRegion(outcome.unitCells);

            return `leaves no place for ${outcome.value} in ${isDefined(region) ? unitName(region) : `row ${outcome.unitCells[0].y + 1}`}`;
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
        const [first] = step.chain;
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
    if (isDefined(placement) && steps.length === 2) {
        return buildSingleLesson(script, sudoku.Field, placement);
    }
    const field = sudoku.Field.flat();
    const walkthrough = steps.flatMap<{ effect: HintPageInterface; evidence?: HintPageInterface }>((step, index) => {
        if (step.kind === StepScriptStepKindEnum.SHOW_CHAIN || step.kind === StepScriptStepKindEnum.SHOW_BRANCH) {
            return [{ effect: buildWitnessPage(step, buildStepScriptState(script, index)) }];
        }

        return step.kind === StepScriptStepKindEnum.StrikeCandidates ? [buildEliminationPage(script, step, index, field)] : [];
    });
    const result = isDefined(placement) ? buildResultPage(script, placement, sudoku, earlierEliminations) : null;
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
