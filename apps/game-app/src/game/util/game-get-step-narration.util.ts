import { msg } from '@lingui/core/macro';
import { HintRegionKindEnum, StepScriptStepKindEnum } from '@suuudokuuu/field-core';
import { ForcingOutcomeKindEnum, SolutionTechniqueEnum } from '@suuudokuuu/techniques';

import { isDefined, isNotEmptyArray } from '@rnw-community/shared';

import { eliminationRevealNarrationsConstant } from '../constant/elimination-reveal-narrations.constant.ts';
import { eliminationStrikeNarrationsConstant } from '../constant/elimination-strike-narrations.constant.ts';
import { techniqueNarrationFamilyConstant } from '../constant/technique-narration-family.constant.ts';
import { ListConjunctionEnum } from '../enum/list-conjunction.enum.ts';
import { NarrationFamilyEnum } from '../enum/narration-family.enum.ts';

import { gameFindSubset } from './game-find-subset.util.ts';
import { gameFormatChainCandidate } from './game-format-chain-candidate.util.ts';
import { gameGetCellName } from './game-get-cell-name.util.ts';
import { gameGetPlacementRevealNarration } from './game-get-placement-reveal-narration.util.ts';

import type { I18n, MessageDescriptor } from '@lingui/core';
import type {
    StepScriptBranchStepInterface,
    StepScriptChainStepInterface,
    StepScriptCandidateInterface,
    StepScriptStepType
} from '@suuudokuuu/field-core';
import type { ChainCandidateInterface, ForcingContradictionType, ForcingOutcomeType } from '@suuudokuuu/techniques';

type RegionSentenceType = (regionNumber: number, digitList: string, cellList: string) => MessageDescriptor;

const hiddenPatterns: Partial<Record<HintRegionKindEnum, RegionSentenceType>> = {
    [HintRegionKindEnum.ROW]: (regionNumber, digitList, cellList) => msg`In row ${regionNumber}, ${digitList} fit only in ${cellList}.`,
    [HintRegionKindEnum.COLUMN]: (regionNumber, digitList, cellList) =>
        msg`In column ${regionNumber}, ${digitList} fit only in ${cellList}.`,
    [HintRegionKindEnum.BOX]: (regionNumber, digitList, cellList) => msg`In box ${regionNumber}, ${digitList} fit only in ${cellList}.`
};

const nakedStrikes: Partial<Record<HintRegionKindEnum, RegionSentenceType>> = {
    [HintRegionKindEnum.ROW]: (regionNumber, digitList) => msg`So ${digitList} cannot go anywhere else in row ${regionNumber}.`,
    [HintRegionKindEnum.COLUMN]: (regionNumber, digitList) => msg`So ${digitList} cannot go anywhere else in column ${regionNumber}.`,
    [HintRegionKindEnum.BOX]: (regionNumber, digitList) => msg`So ${digitList} cannot go anywhere else in box ${regionNumber}.`
};

const conjunctionMessages: Record<ListConjunctionEnum, (leadingItems: string, lastItem: string) => MessageDescriptor> = {
    [ListConjunctionEnum.AND]: (leadingItems, lastItem) => msg`${leadingItems} and ${lastItem}`,
    [ListConjunctionEnum.OR]: (leadingItems, lastItem) => msg`${leadingItems} or ${lastItem}`
};

const gameFormatList = (items: readonly (number | string)[], conjunction: ListConjunctionEnum, i18n: I18n): string => {
    const itemNames = items.map(String);
    const lastItem = itemNames.at(-1) ?? '';

    return itemNames.length < 2 ? lastItem : i18n._(conjunctionMessages[conjunction](itemNames.slice(0, -1).join(', '), lastItem));
};

const formatCandidate = ({ cell, value }: Pick<ChainCandidateInterface, 'cell' | 'value'>): string => `${gameGetCellName(cell)}=${value}`;

const getChainNarration = (step: StepScriptChainStepInterface): MessageDescriptor => {
    const path = step.chain.map(gameFormatChainCandidate).join('');

    return msg`Follow the chain ${path}. "=" is a strong link (at least one end is true) and "−" is a weak link (both ends cannot be true), so one end of the chain is always true.`;
};

const getRefutationNarration = (
    outcome: ForcingContradictionType,
    path: string,
    assumption: Pick<ChainCandidateInterface, 'cell' | 'value'>
): MessageDescriptor => {
    const assumptionCell = gameGetCellName(assumption.cell);
    const assumptionValue = assumption.value;

    if (outcome.kind === ForcingOutcomeKindEnum.NO_POSITION) {
        const { value } = outcome;

        return msg`If ${path} → ${value} has no place left in the outlined cells. So ${assumptionCell} is not ${assumptionValue}.`;
    }

    const cell = gameGetCellName(outcome.cell);

    if (outcome.kind === ForcingOutcomeKindEnum.EMPTY_CELL) {
        return msg`If ${path} → ${cell} runs out of candidates. So ${assumptionCell} is not ${assumptionValue}.`;
    }

    const { value } = outcome;

    return msg`If ${path} → ${cell} would have to be ${value}, which is no longer possible. So ${assumptionCell} is not ${assumptionValue}.`;
};

const isCellContradiction = (outcome: ForcingOutcomeType): outcome is ForcingContradictionType =>
    outcome.kind === ForcingOutcomeKindEnum.EMPTY_CELL || outcome.kind === ForcingOutcomeKindEnum.ASSIGNMENT_CONFLICT;

const findRefutedBranch = (eliminations: readonly StepScriptCandidateInterface[], scriptSteps: readonly StepScriptStepType[]) =>
    scriptSteps
        .flatMap(scriptStep => (scriptStep.kind === StepScriptStepKindEnum.SHOW_BRANCH ? [scriptStep.branch] : []))
        .find(({ assumption }) =>
            eliminations.some(({ cell, value }) => value === assumption.value && gameGetCellName(cell) === gameGetCellName(assumption.cell))
        );

const getBranchNarration = ({ branch, branchIndex, branchCount }: StepScriptBranchStepInterface): MessageDescriptor => {
    const { assumption, implications, outcome } = branch;
    const path = [assumption, ...implications].map(formatCandidate).join(' → ');
    const branchNumber = branchIndex + 1;

    if (outcome.kind === ForcingOutcomeKindEnum.COMMON_PLACEMENT) {
        const placement = formatCandidate(outcome);

        return msg`Branch ${branchNumber} of ${branchCount}: if ${path}. This branch leads to ${placement}.`;
    }

    if (outcome.kind === ForcingOutcomeKindEnum.COMMON_ELIMINATIONS) {
        const eliminations = outcome.eliminations.map(({ cell, value }) => `${gameGetCellName(cell)}≠${value}`).join(', ');

        return msg`Branch ${branchNumber} of ${branchCount}: if ${path}. This branch rules out ${eliminations}.`;
    }

    return getRefutationNarration(outcome, path, assumption);
};

const getSeesAllStrikeNarration = (_valueList: string, eliminationList: string): MessageDescriptor =>
    msg`Each marked cell sees all the highlighted cells, so ${eliminationList}.`;

const getLockedSetRevealNarration = (valueList: string): MessageDescriptor =>
    msg`The highlighted cells hold exactly as many digits as there are cells, so ${valueList} can only go in these cells.`;

const getEliminationList = (eliminations: readonly StepScriptCandidateInterface[], i18n: I18n): string =>
    [...new Set(eliminations.map(({ cell }) => gameGetCellName(cell)))]
        .map(cell => {
            const values = eliminations
                .flatMap(elimination => (gameGetCellName(elimination.cell) === cell ? [elimination.value] : []))
                .join(', ');

            return i18n._(msg`${cell} cannot be ${values}`);
        })
        .join('; ');

const getPlaceNarration = (step: StepScriptStepType, steps: readonly StepScriptStepType[], i18n: I18n): MessageDescriptor => {
    const stepIndex = steps.indexOf(step);
    const valueList = step.narration.values.join(', ');
    const revealStep = steps.at(stepIndex - 1);
    const placement = revealStep?.narration.placement;

    if (
        stepIndex <= 1 ||
        steps.at(stepIndex - 2)?.kind !== StepScriptStepKindEnum.StrikeCandidates ||
        !isDefined(revealStep) ||
        !isDefined(placement)
    ) {
        return msg`Place ${valueList} in the marked cell.`;
    }

    const cellName = gameGetCellName(placement.cell);
    const removedValues = steps
        .flatMap(scriptStep => (scriptStep.kind === StepScriptStepKindEnum.StrikeCandidates ? scriptStep.eliminations : []))
        .flatMap(elimination => (gameGetCellName(elimination.cell) === cellName ? [elimination.value] : []));

    removedValues.sort((left, right) => left - right);

    if (revealStep.narration.technique !== SolutionTechniqueEnum.NakedSingle || !isNotEmptyArray(removedValues)) {
        return gameGetPlacementRevealNarration(revealStep, valueList);
    }

    const { value } = placement;
    const removedList = gameFormatList(removedValues, ListConjunctionEnum.AND, i18n);

    return msg`Only ${value} is left for ${cellName}, with ${removedList} gone.`;
};

const getSubsetNarration = (steps: readonly StepScriptStepType[], stepIndex: number, i18n: I18n): MessageDescriptor | null => {
    const subset = gameFindSubset(steps, stepIndex);
    if (!isDefined(subset)) {
        return null;
    }

    const { isHidden, region, narration, step } = subset;
    const { cells, values } = narration;
    const cellList = gameFormatList(cells.map(gameGetCellName), ListConjunctionEnum.AND, i18n);
    const digitList = gameFormatList(values, ListConjunctionEnum.AND, i18n);

    if (step.kind === StepScriptStepKindEnum.RevealCandidates) {
        const digitChoice = gameFormatList(values, ListConjunctionEnum.OR, i18n);

        return isHidden
            ? (hiddenPatterns[region.kind]?.(region.number, digitList, cellList) ?? null)
            : msg`${digitList} must go in ${cellList}: those cells can only be ${digitChoice}.`;
    }

    if (step.kind !== StepScriptStepKindEnum.StrikeCandidates) {
        return null;
    }

    return isHidden
        ? msg`So ${cellList} can hold only ${digitList}.`
        : (nakedStrikes[region.kind]?.(region.number, digitList, cellList) ?? null);
};

const getRevealNarration = (
    step: Extract<StepScriptStepType, { kind: StepScriptStepKindEnum.RevealCandidates }>,
    scriptSteps: readonly StepScriptStepType[],
    i18n: I18n
): MessageDescriptor => {
    const valueList = step.narration.values.join(', ');
    const family = techniqueNarrationFamilyConstant[step.narration.technique] ?? NarrationFamilyEnum.LOCKED_SET;

    if (step.narration.technique === SolutionTechniqueEnum.Guess) {
        return msg`This reveals the marked cell's digit from the solution.`;
    }

    if (isDefined(step.narration.placement)) {
        return gameGetPlacementRevealNarration(step, valueList);
    }

    const revealNarration = eliminationRevealNarrationsConstant[family] ?? getLockedSetRevealNarration;

    return getSubsetNarration(scriptSteps, scriptSteps.indexOf(step), i18n) ?? revealNarration(valueList, step.candidates);
};

const getStrikeNarration = (
    step: Extract<StepScriptStepType, { kind: StepScriptStepKindEnum.StrikeCandidates }>,
    scriptSteps: readonly StepScriptStepType[],
    i18n: I18n
): MessageDescriptor => {
    const valueList = step.narration.values.join(', ');
    const family = techniqueNarrationFamilyConstant[step.narration.technique] ?? NarrationFamilyEnum.LOCKED_SET;
    const refutedBranch = findRefutedBranch(step.eliminations, scriptSteps);
    const strikeNarration = eliminationStrikeNarrationsConstant[family] ?? getSeesAllStrikeNarration;

    if (isDefined(refutedBranch) && isCellContradiction(refutedBranch.outcome)) {
        return getRefutationNarration(refutedBranch.outcome, formatCandidate(refutedBranch.assumption), refutedBranch.assumption);
    }

    return (
        getSubsetNarration(scriptSteps, scriptSteps.indexOf(step), i18n) ??
        strikeNarration(valueList, getEliminationList(step.eliminations, i18n))
    );
};

export const gameGetStepNarration = (
    step: StepScriptStepType,
    i18n: I18n,
    scriptSteps: readonly StepScriptStepType[] = []
): MessageDescriptor => {
    if (step.kind === StepScriptStepKindEnum.PlaceValue) {
        return getPlaceNarration(step, scriptSteps, i18n);
    }

    if (step.kind === StepScriptStepKindEnum.SHOW_CHAIN) {
        return getChainNarration(step);
    }

    if (step.kind === StepScriptStepKindEnum.SHOW_BRANCH) {
        return getBranchNarration(step);
    }

    return step.kind === StepScriptStepKindEnum.RevealCandidates
        ? getRevealNarration(step, scriptSteps, i18n)
        : getStrikeNarration(step, scriptSteps, i18n);
};
