import { isDefined } from '@rnw-community/shared';

import { GRID_BLANK_VALUE } from '../../solver/constant/grid-blank-value.constant.ts';
import { UNIQUENESS_COUNT_LIMIT } from '../../solver/constant/uniqueness-count-limit.constant.ts';
import { isCompleteValidGrid } from '../../solver/util/is-complete-valid-grid.util.ts';
import { parseGridString } from '../../solver/util/parse-grid-string.util.ts';
import { solverConformanceCases } from '../constant/solver-conformance-cases.constant.ts';

import type { SolverInterface } from '../../solver/interface/solver.interface.ts';
import type { SolverConformanceCaseInterface } from '../interface/solver-conformance-case.interface.ts';

const describeCountFailure = (
    conformanceCase: SolverConformanceCaseInterface,
    grid: Uint8Array,
    solver: SolverInterface
): string | null => {
    const inputGrid = grid.slice();
    const solutionCount = solver.countSolutions(inputGrid, conformanceCase.limit ?? UNIQUENESS_COUNT_LIMIT);
    if (!inputGrid.every((value, cell) => value === grid[cell])) {
        return `${conformanceCase.name}: countSolutions() mutated the input grid`;
    }
    if (solutionCount !== conformanceCase.expectedCount) {
        return `${conformanceCase.name}: expected count ${conformanceCase.expectedCount}, received ${solutionCount}`;
    }

    return null;
};

const describeSolveFailure = (
    conformanceCase: SolverConformanceCaseInterface,
    grid: Uint8Array,
    solver: SolverInterface
): string | null => {
    const inputGrid = grid.slice();
    const solution = solver.solve(inputGrid);
    if (!inputGrid.every((value, cell) => value === grid[cell])) {
        return `${conformanceCase.name}: solve() mutated the input grid`;
    }
    if (conformanceCase.expectedCount === 0) {
        return solution === null ? null : `${conformanceCase.name}: expected no solution from solve()`;
    }
    if (solution === null) {
        return `${conformanceCase.name}: solve() returned null`;
    }
    if (!isCompleteValidGrid(solution)) {
        return `${conformanceCase.name}: solve() returned an incomplete or invalid grid`;
    }
    if (!grid.every((value, cell) => value === GRID_BLANK_VALUE || value === solution[cell])) {
        return `${conformanceCase.name}: solve() result does not match the puzzle givens`;
    }

    return null;
};

export const collectSolverConformanceFailures = (solver: SolverInterface): string[] => {
    const failures: string[] = [];

    for (const conformanceCase of solverConformanceCases) {
        const grid = parseGridString(conformanceCase.puzzle);

        failures.push(
            ...[describeCountFailure(conformanceCase, grid, solver), describeSolveFailure(conformanceCase, grid, solver)].filter(isDefined)
        );
    }

    return failures;
};
