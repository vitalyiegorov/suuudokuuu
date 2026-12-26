import { isDefined } from '@rnw-community/shared';

import { ForcingOutcomeKindEnum } from '../../@generic/enum/forcing-outcome-kind.enum';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util';
import { createPlacementResult } from '../../@generic/util/create-placement-result.util';
import { getIndexedCell } from '../../@generic/util/get-indexed-cell.util';
import { getMaskValues } from '../../@generic/util/get-mask-values.util';
import { isSameCell } from '../../@generic/util/is-same-cell.util';
import { HypothesisPathTracer } from '../class/hypothesis-path-tracer.class';
import { FORCING_CHAIN_MIN_BRANCHES } from '../constant/forcing-chain-min-branches.constant';
import { FORCING_CHAIN_MIN_CELLS } from '../constant/forcing-chain-min-cells.constant';

import { createForcingBranch } from './create-forcing-branch.util';
import { getHypothesisReasonCells } from './get-hypothesis-reason-cells.util';

import type { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface';
import type { TechniqueSearchScopeInterface } from '../../@generic/interface/technique-search-scope.interface';
import type { ForcingOutcomeType } from '../../@generic/type/forcing-outcome.type';
import type { HypothesisBoardInterface } from '../interface/hypothesis-board.interface';
import type { HypothesisPropagationInterface } from '../interface/hypothesis-propagation.interface';
import type { IndexedCandidateInterface } from '../interface/indexed-candidate.interface';
import type { CellInterface } from '@suuudokuuu/generator';

const isScopedPlacement = (cell: CellInterface, value: number, scope: TechniqueSearchScopeInterface): boolean =>
    !isDefined(scope.directTarget) || (isSameCell(cell, scope.directTarget.cell) && value === scope.directTarget.value);

const isScopedElimination = (cell: CellInterface, value: number, scope: TechniqueSearchScopeInterface): boolean =>
    scope.eliminationValues.includes(value) && (!isDefined(scope.directTarget) || isSameCell(cell, scope.directTarget.cell));

const getCommonPlacements = (
    board: HypothesisBoardInterface,
    propagations: HypothesisPropagationInterface[],
    scope: TechniqueSearchScopeInterface
): IndexedCandidateInterface[] => {
    const [firstPropagation, ...otherPropagations] = propagations;
    const placements: IndexedCandidateInterface[] = [];

    if (!isDefined(firstPropagation)) {
        return placements;
    }

    for (const cellIndex of firstPropagation.placedCellIndexes) {
        const value = firstPropagation.placedValues[cellIndex] ?? 0;
        const isCommonPlacement = otherPropagations.every(propagation => propagation.placedValues[cellIndex] === value);

        if (isCommonPlacement && isScopedPlacement(getIndexedCell(board.cells, cellIndex), value, scope)) {
            placements.push({ cellIndex, value });
        }
    }

    placements.sort((firstPlacement, secondPlacement) => firstPlacement.cellIndex - secondPlacement.cellIndex);

    return placements;
};

const getCommonEliminationMask = (propagations: HypothesisPropagationInterface[], cellIndex: number): number =>
    propagations.reduce(
        (commonMask, propagation) => (commonMask === 0 ? commonMask : commonMask & (propagation.eliminatedMasks[cellIndex] ?? 0)),
        -1
    );

const getCommonEliminations = (
    board: HypothesisBoardInterface,
    propagations: HypothesisPropagationInterface[],
    scope: TechniqueSearchScopeInterface
): IndexedCandidateInterface[] => {
    const eliminations: IndexedCandidateInterface[] = [];

    for (let cellIndex = 0; cellIndex < board.cells.length; cellIndex += 1) {
        const commonMask = getCommonEliminationMask(propagations, cellIndex);

        for (const value of commonMask === 0 ? [] : getMaskValues(commonMask, board.valueCount)) {
            if (isScopedElimination(getIndexedCell(board.cells, cellIndex), value, scope)) {
                eliminations.push({ cellIndex, value });
            }
        }
    }

    return eliminations;
};

const createForcingPlacementResult = (
    technique: SolutionTechniqueEnum,
    board: HypothesisBoardInterface,
    placement: IndexedCandidateInterface,
    reasonCells: CellInterface[]
): TechniqueResultInterface => ({
    ...createPlacementResult(technique, getIndexedCell(board.cells, placement.cellIndex), placement.value, reasonCells),
    chainLength: reasonCells.length
});

const getBranchOutcome = (result: TechniqueResultInterface): ForcingOutcomeType =>
    result.kind === 'placement'
        ? { kind: ForcingOutcomeKindEnum.COMMON_PLACEMENT, cell: result.cell, value: result.value }
        : { kind: ForcingOutcomeKindEnum.COMMON_ELIMINATIONS, eliminations: result.eliminations };

const addBranches = (
    board: HypothesisBoardInterface,
    propagations: HypothesisPropagationInterface[],
    result: TechniqueResultInterface,
    getPath: (tracer: HypothesisPathTracer) => number[]
): TechniqueResultInterface => ({
    ...result,
    branches: propagations.map(propagation =>
        createForcingBranch(board, propagation, getBranchOutcome(result), () => getPath(new HypothesisPathTracer(board, propagation)))
    )
});

export const createForcingChainResults = (
    technique: SolutionTechniqueEnum,
    board: HypothesisBoardInterface,
    propagations: HypothesisPropagationInterface[],
    scope: TechniqueSearchScopeInterface
): TechniqueResultInterface[] => {
    const hasUsableBranches =
        propagations.length >= FORCING_CHAIN_MIN_BRANCHES && !propagations.some(propagation => propagation.hasContradiction);

    if (!hasUsableBranches) {
        return [];
    }

    const reasonCells = getHypothesisReasonCells(board, propagations);

    if (reasonCells.length < FORCING_CHAIN_MIN_CELLS) {
        return [];
    }

    const placementResults = getCommonPlacements(board, propagations, scope).map(placement =>
        addBranches(board, propagations, createForcingPlacementResult(technique, board, placement, reasonCells), tracer =>
            tracer.getPlacementPath(placement.cellIndex)
        )
    );
    const eliminations = getCommonEliminations(board, propagations, scope);
    const eliminationResults = createEliminationResults(
        technique,
        eliminations.map(elimination => ({ cell: getIndexedCell(board.cells, elimination.cellIndex), value: elimination.value })),
        reasonCells,
        reasonCells.length
    ).map(result => addBranches(board, propagations, result, tracer => tracer.getEliminationPath(eliminations)));

    return [...placementResults, ...eliminationResults];
};
