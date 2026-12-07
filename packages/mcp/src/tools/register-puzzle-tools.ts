import { registerAppTool } from '@modelcontextprotocol/ext-apps/server';
import { parsePuzzleText } from '@suuudokuuu/encoder';
import { DifficultyEnum } from '@suuudokuuu/generator';
import {
    ImportedPuzzleAssessmentKindEnum,
    assessImportedPuzzle,
    forgeSerializablePuzzle,
    getDailyDateString,
    getDailyDifficulty,
    getDailyPuzzleSeed
} from '@suuudokuuu/puzzle-forge';
import { GRID_CELL_COUNT } from '@suuudokuuu/solver-core';
import { z } from 'zod';

import { isDefined } from '@rnw-community/shared';

import { BOARD_URI, READ_ONLY_ANNOTATIONS } from '../constants/protocol.constant.js';
import { puzzleInput } from '../constants/tool-input.constant.js';
import { sharedPuzzleUrl } from '../utils/shared-puzzle-url.util.js';
import { toolError } from '../utils/tool-error.util.js';
import { toolText } from '../utils/tool-text.util.js';

import type { McpServer } from '@modelcontextprotocol/server';
import type { SerializedPuzzleInterface } from '@suuudokuuu/puzzle-forge';

const difficultySchema = z.enum(DifficultyEnum);
const puzzleOutputSchema = z.object({
    difficulty: difficultySchema,
    puzzle: z.string(),
    rating: z.number(),
    playUrl: z.url()
});

const boardToolConfig = (invoking: string) => ({
    annotations: READ_ONLY_ANNOTATIONS,
    _meta: {
        ui: { resourceUri: BOARD_URI },
        'openai/toolInvocation/invoking': invoking,
        'openai/toolInvocation/invoked': 'Sudoku board ready'
    }
});

const assessmentErrors: Readonly<Record<Exclude<ImportedPuzzleAssessmentKindEnum, ImportedPuzzleAssessmentKindEnum.UNIQUE>, string>> = {
    [ImportedPuzzleAssessmentKindEnum.CONFLICT]: 'This grid repeats a digit in a row, column, or box.',
    [ImportedPuzzleAssessmentKindEnum.COMPLETE]: 'This grid is already complete.',
    [ImportedPuzzleAssessmentKindEnum.NO_SOLUTION]: 'This grid has no solution.',
    [ImportedPuzzleAssessmentKindEnum.MULTIPLE_SOLUTIONS]: 'This grid has more than one solution.'
};

const buildPuzzleResult = (
    { sudokuString, solutionString, rating, isRatingCeiling }: SerializedPuzzleInterface,
    difficulty: DifficultyEnum,
    date?: string
) => {
    const playUrl = sharedPuzzleUrl({
        field: sudokuString,
        rating,
        isRatingCeiling,
        difficulty: Object.values(DifficultyEnum).indexOf(difficulty)
    });
    const text = [
        'When the interactive Suuudokuuu board is shown, do not redraw the grid, list its digits, or add a play link or button; reply briefly and invite the player to ask for a hint.',
        `If your client cannot show the board, share this play link instead: ${playUrl}`,
        'When the player asks for help, call next_hint with this puzzle and the latest progress grid the board shared with you.'
    ].join(' ');

    return {
        structuredContent: { difficulty, puzzle: sudokuString, rating, playUrl, ...(isDefined(date) && { date }) },
        content: [toolText(text)],
        _meta: { solution: solutionString }
    };
};

const playPuzzle = (text: string, difficulty?: DifficultyEnum) => {
    const puzzle = parsePuzzleText(text);

    if (!isDefined(puzzle)) {
        return toolError(`Expected ${GRID_CELL_COUNT} cells of 1–9, 0 or a dot.`);
    }

    const assessment = assessImportedPuzzle(puzzle);

    if (assessment.kind !== ImportedPuzzleAssessmentKindEnum.UNIQUE) {
        return toolError(assessmentErrors[assessment.kind]);
    }

    const { solutionString, rating, isRatingCeiling } = assessment;

    return buildPuzzleResult({ sudokuString: puzzle, solutionString, rating, isRatingCeiling }, difficulty ?? assessment.difficulty);
};

export const registerPuzzleTools = (server: McpServer): void => {
    registerAppTool(
        server,
        'new_sudoku',
        {
            ...boardToolConfig('Preparing a Sudoku'),
            title: 'New Sudoku',
            description: 'Generates a playable Sudoku puzzle at the selected difficulty and opens it on the interactive board.',
            inputSchema: z.object({ difficulty: difficultySchema.default(DifficultyEnum.Medium) }),
            outputSchema: puzzleOutputSchema
        },
        ({ difficulty }) => buildPuzzleResult(forgeSerializablePuzzle(difficulty), difficulty)
    );

    registerAppTool(
        server,
        'daily_sudoku',
        {
            ...boardToolConfig('Fetching the daily Sudoku'),
            title: 'Daily Sudoku',
            description: 'Opens the Suuudokuuu daily puzzle for the current UTC date on the interactive board.',
            inputSchema: z.object({}),
            outputSchema: puzzleOutputSchema.extend({ date: z.iso.date() })
        },
        () => {
            const date = getDailyDateString(Date.now());
            const difficulty = getDailyDifficulty(date);

            return buildPuzzleResult(forgeSerializablePuzzle(difficulty, getDailyPuzzleSeed(date)), difficulty, date);
        }
    );

    registerAppTool(
        server,
        'play_sudoku',
        {
            ...boardToolConfig('Opening your Sudoku'),
            title: 'Play Sudoku',
            description:
                'Opens a specific Sudoku on the interactive board, such as a grid the user pasted or a puzzle they followed from a Suuudokuuu link. The grid must have exactly one solution.',
            inputSchema: z.object({ puzzle: puzzleInput, difficulty: difficultySchema.optional() }),
            outputSchema: puzzleOutputSchema
        },
        ({ puzzle, difficulty }) => playPuzzle(puzzle, difficulty)
    );
};
