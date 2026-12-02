import { parsePuzzleText } from '@suuudokuuu/encoder';
import { ratePuzzle } from '@suuudokuuu/rating';
import { BitmaskSolver } from '@suuudokuuu/solver-bitmask';
import { GRID_CELL_COUNT, UNIQUENESS_COUNT_LIMIT, formatGridString, parseGridString } from '@suuudokuuu/solver-core';

import { isDefined } from '@rnw-community/shared';

import { sharedPuzzleUrl } from '../utils/shared-puzzle-url.util.js';
import { toolError } from '../utils/tool-error.util.js';
import { toolText } from '../utils/tool-text.util.js';

import type { CallToolResult } from '@modelcontextprotocol/server';

export const solveSudoku = (text: string): CallToolResult => {
    const puzzle = parsePuzzleText(text);

    if (!isDefined(puzzle)) {
        return toolError(`Paste a Sudoku grid with ${GRID_CELL_COUNT} cells. Use digits 1–9 for clues and 0 or a dot for empty cells.`);
    }

    const grid = parseGridString(puzzle.replaceAll('.', '0'));
    const solver = new BitmaskSolver();
    const solutionCount = solver.countSolutions(grid, UNIQUENESS_COUNT_LIMIT);

    if (solutionCount === 0) {
        return {
            structuredContent: { isValid: false, hasUniqueSolution: false },
            content: [toolText('This grid has no solution. Check the clues for duplicates or contradictions.')]
        };
    }

    if (solutionCount === UNIQUENESS_COUNT_LIMIT) {
        return {
            structuredContent: { isValid: true, hasUniqueSolution: false },
            content: [toolText('This grid has multiple solutions. Add more clues to identify a unique solution.')]
        };
    }

    const solvedGrid = solver.solve(grid);

    if (!isDefined(solvedGrid)) {
        return toolError('The solver could not produce a solution. Check the grid and retry.');
    }

    const solution = formatGridString(solvedGrid);
    const { isCeiling, rating } = ratePuzzle(puzzle);
    const playUrl = sharedPuzzleUrl({ field: puzzle, rating, isRatingCeiling: isCeiling, difficulty: null });

    return {
        structuredContent: { isValid: true, hasUniqueSolution: true, solution, rating, playUrl },
        content: [toolText(`This grid has one solution and an SE rating of ${rating}${isCeiling ? '+' : ''}.`)]
    };
};
