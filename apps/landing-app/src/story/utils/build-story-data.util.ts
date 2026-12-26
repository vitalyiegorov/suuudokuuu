import { Sudoku, defaultSudokuConfig } from '@suuudokuuu/generator';
import { forgeSerializablePuzzle } from '@suuudokuuu/puzzle-forge';
import { SolutionTechniqueEnum, TechniqueManager, createTechniqueStrategies } from '@suuudokuuu/techniques';

import { isNotEmptyArray } from '@rnw-community/shared';

import { DIFFICULTY_LADDER } from '../../difficulty/constants/difficulty-name.constant.ts';
import { buildTechniqueExample } from '../../techniques/utils/build-technique-example.util.ts';
import { BOARD_CELLS, OPENING_LAYER } from '../constants/tile-layout.constant.ts';

import { readAt } from './read-at.util.ts';
import { readBand } from './read-band.util.ts';
import { readCubeDigit } from './read-cube-digit.util.ts';

import type { TechniqueExampleCellInterface } from '../../techniques/interfaces/technique-example-cell.interface.ts';
import type { StoryDataInterface } from '../interfaces/story-data.interface.ts';
import type { CellInterface } from '@suuudokuuu/generator';

const PUZZLE_SEED = 1;
const EMPTY_CELL = '.';
const OPENING_PUZZLE = '8..9.6...936.......14.2...6.5...91.7.6.14..581.....3...8..93.7....4..5.2...58..9.';
const HINT_PUZZLE = '...5....773.29146..1.7...2...79...8..5417...2..1....46.......5..7265.3.4....1....';

const toCellIndex = ({ x, y }: Pick<CellInterface, 'x' | 'y'>): number => y * defaultSudokuConfig.fieldSize + x;

const findProof = (givens: string, { x, y }: Pick<CellInterface, 'x' | 'y'>, digit: number): number[] =>
    Array.from(givens).flatMap((given, cell) => {
        const isNearby =
            readBand(cell % defaultSudokuConfig.fieldSize) === readBand(x) ||
            readBand(Math.floor(cell / defaultSudokuConfig.fieldSize)) === readBand(y);

        return given === String(digit) && isNearby ? [cell] : [];
    });

const buildOpening = (): StoryDataInterface['opening'] => {
    const givens = OPENING_PUZZLE;
    const solution = Array.from({ length: BOARD_CELLS }, (_, cell) =>
        readCubeDigit(cell % defaultSudokuConfig.fieldSize, Math.floor(cell / defaultSudokuConfig.fieldSize), OPENING_LAYER)
    ).join('');

    if (Array.from(givens).some((given, cell) => given !== EMPTY_CELL && given !== solution[cell])) {
        throw new Error('Expected the opening board to be the middle slice of the cube');
    }

    const step = new TechniqueManager(Sudoku.fromString(givens, defaultSudokuConfig), createTechniqueStrategies()).findNextStep();

    if (step?.kind !== 'placement') {
        throw new Error('Expected the opening board to start with a placement');
    }

    return { givens, solution, target: toCellIndex(step.cell), digit: step.value, proof: findProof(givens, step.cell, step.value) };
};

const buildHint = (): StoryDataInterface['hint'] => {
    const { eliminations, rows } = buildTechniqueExample(HINT_PUZZLE, SolutionTechniqueEnum.XWing);
    const digit = readAt(eliminations, 0).value;
    const cells = rows.flatMap(row => row.cells);
    const findCells = (isWanted: (cell: TechniqueExampleCellInterface) => boolean): number[] =>
        cells.flatMap((cell, index) => (isWanted(cell) ? [index] : []));

    return {
        givens: HINT_PUZZLE,
        pattern: findCells(({ isPatternCell }) => isPatternCell),
        eliminated: findCells(({ eliminatedCandidates }) => isNotEmptyArray(eliminatedCandidates)),
        candidates: findCells(({ candidates }) => candidates.includes(digit)),
        digit
    };
};

const createStoryData = (): StoryDataInterface => ({
    opening: buildOpening(),
    hint: buildHint(),
    levels: DIFFICULTY_LADDER.map(difficulty => forgeSerializablePuzzle(difficulty, PUZZLE_SEED).sudokuString)
});

let storyData: StoryDataInterface | null = null;

export const buildStoryData = (): StoryDataInterface => {
    storyData ??= createStoryData();

    return storyData;
};
