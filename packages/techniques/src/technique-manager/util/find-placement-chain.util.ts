import { isDefined, isNotEmptyArray } from '@rnw-community/shared';

import { CandidateContext } from '../../@generic/class/candidate-context.class.ts';
import { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';
import { isSameCell } from '../../@generic/util/is-same-cell.util.ts';
import { PLACEMENT_CHAIN } from '../constant/placement-chain.constant.ts';

import { applyTechniqueStep } from './apply-technique-step.util.ts';
import { createTechniqueStrategies } from './create-technique-strategies.util.ts';
import { findProgressingStep } from './find-progressing-step.util.ts';
import { isProgressingResult } from './is-progressing-result.util.ts';

import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { TechniqueStrategyInterface } from '../../@generic/interface/technique-strategy.interface.ts';
import type { Sudoku } from '@suuudokuuu/generator';

const isSingleValueElimination = (step: TechniqueResultInterface): boolean =>
    step.kind === 'elimination' && step.eliminations.every(elimination => elimination.value === step.value);

const coversElimination = (context: CandidateContext, result: TechniqueResultInterface, step: TechniqueResultInterface): boolean =>
    step.eliminations.every(
        elimination =>
            !context.getCandidates(elimination.cell).includes(elimination.value) ||
            result.eliminations.some(
                resultElimination => isSameCell(resultElimination.cell, elimination.cell) && resultElimination.value === elimination.value
            )
    );

const isSameDeduction = (context: CandidateContext, result: TechniqueResultInterface, step: TechniqueResultInterface): boolean => {
    if (result.kind !== step.kind) {
        return false;
    }

    if (step.kind === 'placement') {
        return isSameCell(result.cell, step.cell) && result.value === step.value;
    }

    return isProgressingResult(context, result) && coversElimination(context, result, step);
};

const rederiveStep = (
    strategies: TechniqueStrategyInterface[],
    context: CandidateContext,
    step: TechniqueResultInterface
): TechniqueResultInterface | undefined => {
    const strategy = strategies.find(candidate => candidate.technique === step.technique);
    const results = isSingleValueElimination(step)
        ? strategy?.find(context, { cell: step.cell, value: step.value, intent: 'enabling' })
        : strategy?.find(context);

    return results?.find(result => isSameDeduction(context, result, step));
};

const replayChain = (
    strategies: TechniqueStrategyInterface[],
    startContext: CandidateContext,
    steps: TechniqueResultInterface[]
): TechniqueResultInterface[] | null => {
    const replayedSteps: TechniqueResultInterface[] = [];

    let context = startContext;

    for (const step of steps) {
        if (isProgressingResult(context, step)) {
            const replayedStep = rederiveStep(strategies, context, step);

            if (!isDefined(replayedStep)) {
                return null;
            }

            replayedSteps.push(replayedStep);
            context = applyTechniqueStep(context, replayedStep);
        }
    }

    return replayedSteps;
};

const pruneChain = (
    strategies: TechniqueStrategyInterface[],
    steps: TechniqueResultInterface[],
    contexts: CandidateContext[]
): TechniqueResultInterface[] => {
    let keptSteps = steps.slice(-1);

    for (let stepIndex = steps.length - 2; stepIndex >= 0; stepIndex -= 1) {
        const context = contexts[stepIndex];
        const step = steps[stepIndex];

        if (isDefined(context) && isDefined(step)) {
            keptSteps = replayChain(strategies, context, keptSteps) ?? [step, ...keptSteps];
        }
    }

    return keptSteps;
};

const getBranchPathLength = (result: TechniqueResultInterface): number =>
    (result.branches ?? []).reduce((pathLength, branch) => pathLength + 1 + branch.implications.length, 0);

const memoizeStrategy = (strategy: TechniqueStrategyInterface): TechniqueStrategyInterface => {
    const resultsByContext = new WeakMap<CandidateContext, TechniqueResultInterface[]>();

    return {
        technique: strategy.technique,
        find: (context, target) => {
            if (isDefined(target)) {
                return strategy.find(context, target);
            }

            const results = resultsByContext.get(context) ?? strategy.find(context);

            resultsByContext.set(context, results);

            return results;
        }
    };
};

const createBudgetedStrategies = (unbudgetedStrategies: TechniqueStrategyInterface[]): TechniqueStrategyInterface[] => {
    let spentWork = 0;

    return unbudgetedStrategies.map(strategy => ({
        technique: strategy.technique,
        find: (context, target) => {
            if (spentWork >= PLACEMENT_CHAIN.WORK_BUDGET) {
                return [];
            }

            spentWork += PLACEMENT_CHAIN.SCAN_COSTS[strategy.technique] ?? PLACEMENT_CHAIN.DEFAULT_SCAN_COST;

            return [...strategy.find(context, target)].sort(
                (firstResult, secondResult) => getBranchPathLength(firstResult) - getBranchPathLength(secondResult)
            );
        }
    }));
};

const singleTechniques = new Set([SolutionTechniqueEnum.FullHouse, SolutionTechniqueEnum.NakedSingle, SolutionTechniqueEnum.HiddenSingle]);
const chainFamilyRanks: Partial<Record<SolutionTechniqueEnum, number>> = {
    [SolutionTechniqueEnum.XChain]: 1,
    [SolutionTechniqueEnum.XYChain]: 1,
    [SolutionTechniqueEnum.AIC]: 1,
    [SolutionTechniqueEnum.NishioForcingChain]: 2,
    [SolutionTechniqueEnum.CellForcingChain]: 2,
    [SolutionTechniqueEnum.RegionForcingChain]: 2
};

const getChainFamilyRank = (technique: SolutionTechniqueEnum): number => chainFamilyRanks[technique] ?? 0;

const findShortPlacementRoute = (
    strategies: TechniqueStrategyInterface[],
    singleStrategies: TechniqueStrategyInterface[],
    context: CandidateContext
): TechniqueResultInterface[] => {
    for (const strategy of strategies) {
        for (const result of strategy.find(context).filter(candidate => isProgressingResult(context, candidate))) {
            if (result.kind === 'placement') {
                return [result];
            }

            const enabledPlacement = findProgressingStep(applyTechniqueStep(context, result), singleStrategies);

            if (isDefined(enabledPlacement)) {
                return [result, enabledPlacement];
            }
        }
    }

    return [];
};

const extendGreedyPlacementChain = (
    strategies: TechniqueStrategyInterface[],
    startContext: CandidateContext,
    firstStep: TechniqueResultInterface
): { readonly steps: TechniqueResultInterface[]; readonly contexts: CandidateContext[] } => {
    const steps = [firstStep];
    const contexts: CandidateContext[] = [];
    let context = startContext;
    let step: TechniqueResultInterface | null = firstStep;

    while (isDefined(step) && step.kind !== 'placement') {
        contexts.push(context);
        context = applyTechniqueStep(context, step);

        if (steps.length >= PLACEMENT_CHAIN.MAX_STEPS) {
            break;
        }

        step = findProgressingStep(context, strategies);

        if (!isDefined(step)) {
            return { steps, contexts };
        }

        steps.push(step);
    }

    contexts.push(context);

    return { steps, contexts };
};

const findPlacementRoute = (
    unbudgetedStrategies: TechniqueStrategyInterface[],
    steps: TechniqueResultInterface[],
    contexts: CandidateContext[]
): TechniqueResultInterface[] => {
    const shortRouteStrategies = createBudgetedStrategies(unbudgetedStrategies);
    const singleStrategies = unbudgetedStrategies.filter(strategy => singleTechniques.has(strategy.technique));

    for (const [contextIndex, routeContext] of contexts.entries()) {
        const shortRoute = findShortPlacementRoute(shortRouteStrategies, singleStrategies, routeContext);

        if (isNotEmptyArray(shortRoute)) {
            return pruneChain(shortRouteStrategies, [...steps.slice(0, contextIndex), ...shortRoute], contexts.slice(0, contextIndex + 1));
        }
    }

    return [];
};

export const findPlacementChain = (
    start: Sudoku | CandidateContext,
    registryStrategies = createTechniqueStrategies(),
    includeFirstStepOnExhaustion = false
): TechniqueResultInterface[] => {
    const unbudgetedStrategies = [...registryStrategies]
        .sort(
            (firstStrategy, secondStrategy) =>
                PLACEMENT_CHAIN.DIFFICULTIES[firstStrategy.technique] - PLACEMENT_CHAIN.DIFFICULTIES[secondStrategy.technique]
        )
        .map(memoizeStrategy);
    const strategies = createBudgetedStrategies(unbudgetedStrategies);
    const context = start instanceof CandidateContext ? start : CandidateContext.fromSudoku(start);
    const firstStep = findProgressingStep(context, strategies);

    if (!isDefined(firstStep)) {
        return [];
    }

    const difficultyLimit = PLACEMENT_CHAIN.DIFFICULTIES[firstStep.technique] + PLACEMENT_CHAIN.DIFFICULTY_TOLERANCE;
    const isWithinDifficulty = (strategy: TechniqueStrategyInterface): boolean =>
        PLACEMENT_CHAIN.DIFFICULTIES[strategy.technique] <= difficultyLimit &&
        getChainFamilyRank(strategy.technique) <= getChainFamilyRank(firstStep.technique);
    const greedyStrategies = strategies.filter(isWithinDifficulty);
    const { steps, contexts } = extendGreedyPlacementChain(greedyStrategies, context, firstStep);

    const route =
        steps.at(-1)?.kind === 'placement'
            ? pruneChain(greedyStrategies, steps, contexts)
            : findPlacementRoute(unbudgetedStrategies.filter(isWithinDifficulty), steps, contexts);

    return isNotEmptyArray(route) || !includeFirstStepOnExhaustion ? route : [firstStep];
};
