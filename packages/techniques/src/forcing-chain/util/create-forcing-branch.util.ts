import type { CandidateEliminationInterface } from '../../@generic/interface/candidate-elimination.interface';
import type { ForcingBranchInterface } from '../../@generic/interface/forcing-branch.interface';
import type { ForcingOutcomeType } from '../../@generic/type/forcing-outcome.type';
import type { HypothesisBoardInterface } from '../interface/hypothesis-board.interface';
import type { HypothesisPropagationInterface } from '../interface/hypothesis-propagation.interface';

export const createForcingBranch = (
    board: HypothesisBoardInterface,
    propagation: HypothesisPropagationInterface,
    outcome: ForcingOutcomeType,
    getPathCellIndexes: () => number[]
): ForcingBranchInterface => {
    const getCandidate = (cellIndex: number): CandidateEliminationInterface => ({
        cell: board.cells[cellIndex],
        value: propagation.placedValues[cellIndex]
    });
    let implications: CandidateEliminationInterface[] | undefined;

    return {
        assumption: getCandidate(propagation.placedCellIndexes[0]),
        get implications(): CandidateEliminationInterface[] {
            implications ??= getPathCellIndexes().slice(1).map(getCandidate);

            return implications;
        },
        outcome
    };
};
