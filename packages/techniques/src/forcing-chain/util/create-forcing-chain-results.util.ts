import { isDefined } from '@rnw-community/shared';

import { ForcingOutcomeKindEnum } from '../../@generic/enum/forcing-outcome-kind.enum.ts';
import { createEliminationResults } from '../../@generic/util/create-elimination-results.util.ts';
import { createPlacementResult } from '../../@generic/util/create-placement-result.util.ts';
import { getIndexedCell } from '../../@generic/util/get-indexed-cell.util.ts';
import { getMaskValues } from '../../@generic/util/get-mask-values.util.ts';
import { isSameCell } from '../../@generic/util/is-same-cell.util.ts';
import { HypothesisPathTracer } from '../class/hypothesis-path-tracer.class.ts';
import { FORCING_CHAIN_MIN_BRANCHES } from '../constant/forcing-chain-min-branches.constant.ts';
import { FORCING_CHAIN_MIN_CELLS } from '../constant/forcing-chain-min-cells.constant.ts';

import { getHypothesisReasonCells } from './get-hypothesis-reason-cells.util.ts';

import type { SolutionTechniqueEnum } from '../../@generic/enum/solution-technique.enum.ts';
import type { TechniqueResultInterface } from '../../@generic/interface/technique-result.interface.ts';
import type { TechniqueSearchScopeInterface } from '../../@generic/interface/technique-search-scope.interface.ts';
import type { ForcingChainScanInterface } from '../interface/forcing-chain-scan.interface.ts';
import type { HypothesisBoardInterface } from '../interface/hypothesis-board.interface.ts';
import type { HypothesisPropagationInterface } from '../interface/hypothesis-propagation.interface.ts';
import type { IndexedCandidateInterface } from '../interface/indexed-candidate.interface.ts';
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

export const createForcingChainResults = (
    technique: SolutionTechniqueEnum,
    { propagator, scope }: ForcingChainScanInterface,
    propagations: HypothesisPropagationInterface[]
): TechniqueResultInterface[] => {
    const board = propagator.getBoard();
    const hasUsableBranches =
        propagations.length >= FORCING_CHAIN_MIN_BRANCHES && !propagations.some(propagation => propagation.hasContradiction);

    if (!hasUsableBranches) {
        return [];
    }

    const reasonCells = getHypothesisReasonCells(board, propagations);

    if (reasonCells.length < FORCING_CHAIN_MIN_CELLS) {
        return [];
    }

    const placementResults = getCommonPlacements(board, propagations, scope).map(({ cellIndex, value }) => {
        const cell = getIndexedCell(board.cells, cellIndex);

        return {
            ...createPlacementResult(technique, cell, value),
            reasonCells: [...reasonCells],
            chainLength: reasonCells.length,
            branches: propagations.map(propagation =>
                propagator.createForcingBranch(propagation, { kind: ForcingOutcomeKindEnum.COMMON_PLACEMENT, cell, value }, () =>
                    new HypothesisPathTracer(board, propagation).getPlacementPath(cellIndex)
                )
            )
        };
    });
    const eliminations = getCommonEliminations(board, propagations, scope);
    const eliminationResults = createEliminationResults(
        technique,
        eliminations.map(elimination => ({ cell: getIndexedCell(board.cells, elimination.cellIndex), value: elimination.value })),
        reasonCells
    ).map(result => ({
        ...result,
        chainLength: reasonCells.length,
        branches: propagations.map(propagation =>
            propagator.createForcingBranch(
                propagation,
                { kind: ForcingOutcomeKindEnum.COMMON_ELIMINATIONS, eliminations: result.eliminations },
                () => new HypothesisPathTracer(board, propagation).getEliminationPath(eliminations)
            )
        )
    }));

    return [...placementResults, ...eliminationResults];
};
