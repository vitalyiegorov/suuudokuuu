import { registerAppTool } from '@modelcontextprotocol/ext-apps/server';
import { DifficultyEnum } from '@suuudokuuu/generator';
import { forgeSerializablePuzzle, getDailyDateString, getDailyDifficulty, getDailyPuzzleSeed } from '@suuudokuuu/puzzle-forge';
import { z } from 'zod';

import { isDefined } from '@rnw-community/shared';

import { BOARD_URI, READ_ONLY_ANNOTATIONS } from '../constants/protocol.constant.js';
import { sharedPuzzleUrl } from '../utils/shared-puzzle-url.util.js';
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

const puzzleToolConfig = {
    annotations: READ_ONLY_ANNOTATIONS,
    _meta: { ui: { resourceUri: BOARD_URI } }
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
    const text = isDefined(date)
        ? `Here is the ${difficulty} daily Sudoku for ${date} (UTC).`
        : `Here is a new Sudoku puzzle at ${difficulty} difficulty.`;

    return {
        structuredContent: { difficulty, puzzle: sudokuString, rating, playUrl, ...(isDefined(date) && { date }) },
        content: [toolText(text)],
        _meta: { solution: solutionString }
    };
};

export const registerPuzzleTools = (server: McpServer): void => {
    registerAppTool(
        server,
        'new_sudoku',
        {
            ...puzzleToolConfig,
            title: 'New Sudoku',
            description: 'Generates a playable Sudoku puzzle at the selected difficulty.',
            inputSchema: z.object({ difficulty: difficultySchema.default(DifficultyEnum.Medium) }),
            outputSchema: puzzleOutputSchema
        },
        ({ difficulty }) => buildPuzzleResult(forgeSerializablePuzzle(difficulty), difficulty)
    );

    registerAppTool(
        server,
        'daily_sudoku',
        {
            ...puzzleToolConfig,
            title: 'Daily Sudoku',
            description: 'Returns the Suuudokuuu daily puzzle for the current UTC date.',
            inputSchema: z.object({}),
            outputSchema: puzzleOutputSchema.extend({ date: z.iso.date() })
        },
        () => {
            const date = getDailyDateString(Date.now());
            const difficulty = getDailyDifficulty(date);

            return buildPuzzleResult(forgeSerializablePuzzle(difficulty, getDailyPuzzleSeed(date)), difficulty, date);
        }
    );
};
