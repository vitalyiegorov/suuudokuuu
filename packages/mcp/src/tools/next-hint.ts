import { parsePuzzleText } from '@suuudokuuu/encoder';
import { Sudoku } from '@suuudokuuu/generator';
import { BitmaskSolver } from '@suuudokuuu/solver-bitmask';
import { GRID_CELL_COUNT, UNIQUENESS_COUNT_LIMIT, formatGridString, parseGridString } from '@suuudokuuu/solver-core';
import { SolutionTechniqueEnum, TechniqueManager } from '@suuudokuuu/techniques';

import { isDefined } from '@rnw-community/shared';

import { toolError, toolText } from './tool-result.js';

import type { CallToolResult } from '@modelcontextprotocol/server';
import type { CellInterface } from '@suuudokuuu/generator';
import type { TechniqueResultInterface } from '@suuudokuuu/techniques';

const formatCell = ({ x, y }: Pick<CellInterface, 'x' | 'y'>): string => `r${y + 1}c${x + 1}`;

const formatTechnique = (technique: SolutionTechniqueEnum): string =>
    SolutionTechniqueEnum[technique]
        .replaceAll(/([a-z])([A-Z])/gu, '$1 $2')
        .replaceAll(/([A-Z])([A-Z][a-z])/gu, '$1 $2')
        .replaceAll(/\b([A-Z]+) (Wing|Chain)\b/gu, '$1-$2')
        .replace('ALSXZ', 'ALS-XZ')
        .replace('Sue De Coq', 'Sue de Coq');

const explainHint = ({ cell, eliminations, kind, reasonCells, technique, value }: TechniqueResultInterface): CallToolResult => {
    const techniqueName = formatTechnique(technique);
    const targets = (kind === 'placement' ? [{ cell, value }] : eliminations).map(target => ({
        cell: formatCell(target.cell),
        digit: target.value
    }));
    const pattern = reasonCells.map(formatCell).join(', ');
    const action = targets.map(target => `${target.digit} from ${target.cell}`).join(', ');
    const placement = `Place ${value} at ${formatCell(cell)}.`;
    let explanation = `${techniqueName} in ${pattern} rules out ${action}.`;

    if (technique === SolutionTechniqueEnum.FullHouse) {
        explanation = `${placement} It fills the only empty cell in its row, column, or box.`;
    } else if (technique === SolutionTechniqueEnum.NakedSingle) {
        explanation = `${placement} Every other digit already appears in its row, column, or box.`;
    } else if (technique === SolutionTechniqueEnum.HiddenSingle) {
        explanation = `${placement} It is the only cell that can hold ${value} in one of its units.`;
    } else if (kind === 'placement') {
        explanation = `${placement} The ${techniqueName} pattern at ${pattern} forces this digit.`;
    }

    return { structuredContent: { technique: techniqueName, targets, explanation }, content: [toolText(explanation)] };
};

export const nextHint = (text: string, progress?: string): CallToolResult => {
    const puzzle = parsePuzzleText(text);
    const current = progress?.replaceAll('0', '.') ?? puzzle;

    if (!isDefined(puzzle) || !isDefined(current)) {
        return toolError(`Paste a Sudoku grid with ${GRID_CELL_COUNT} cells. Use 0 or a dot for empty cells.`);
    }

    if (current.length !== GRID_CELL_COUNT || /[^1-9.]/u.test(current)) {
        return toolError(`Progress must contain ${GRID_CELL_COUNT} digits or dots, with 0 or a dot for empty cells.`);
    }

    if (Array.from(puzzle).some((given, index) => given !== '.' && given !== current[index])) {
        return toolError('Progress must keep every original clue in its original cell.');
    }

    const grid = parseGridString(current.replaceAll('.', '0'));
    const solver = new BitmaskSolver();

    if (solver.countSolutions(grid, UNIQUENESS_COUNT_LIMIT) !== 1) {
        return toolError('A hint needs a grid with one solution. Check for incorrect entries or add missing clues.');
    }

    const solution = solver.solve(grid);

    if (!isDefined(solution)) {
        return toolError('The solver could not verify the grid. Check your entries and retry.');
    }

    const step = new TechniqueManager(Sudoku.fromPuzzleAndSolution(current, formatGridString(solution))).findNextStep();

    if (!isDefined(step) || step.technique === SolutionTechniqueEnum.Guess) {
        const explanation = isDefined(step) ? 'No supported logical technique found a move in this grid.' : 'The grid is complete.';

        return { structuredContent: { explanation }, content: [toolText(explanation)] };
    }

    return explainHint(step);
};
