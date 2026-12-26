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
import * as Effect from 'effect/Effect';
import * as Schema from 'effect/Schema';

import { isDefined } from '@rnw-community/shared';

import { BOARD_URI } from '../constant/board-uri.constant.ts';
import { READ_ONLY_ANNOTATIONS } from '../constant/read-only-annotations.constant.ts';
import { playUrlOutputSchema } from '../schema/play-url-output.schema.ts';
import { puzzleInputSchema } from '../schema/puzzle-input.schema.ts';

import { sharedPuzzleUrl } from './shared-puzzle-url.util.ts';
import { toolError } from './tool-error.util.ts';
import { toolSchema } from './tool-schema.util.ts';
import { toolText } from './tool-text.util.ts';

import type { McpServer } from '@modelcontextprotocol/server';
import type { SerializedPuzzleInterface } from '@suuudokuuu/puzzle-forge';

const datePattern =
    /^(?:(?:\d\d[2468][048]|\d\d[13579][26]|\d\d0[48]|[02468][048]00|[13579][26]00)-02-29|\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\d|30)|02-(?:0[1-9]|1\d|2[0-8])))$/u;
const difficultySchema = Schema.Literals(Object.values(DifficultyEnum));
const puzzleOutput = Schema.Struct({
    difficulty: difficultySchema,
    puzzle: Schema.String,
    rating: Schema.Finite,
    playUrl: playUrlOutputSchema
});
const puzzleOutputSchema = toolSchema(puzzleOutput);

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
            inputSchema: toolSchema(
                Schema.Struct({
                    difficulty: difficultySchema
                        .annotate({ default: DifficultyEnum.Medium })
                        .pipe(Schema.withDecodingDefaultKey(Effect.succeed(DifficultyEnum.Medium)))
                })
            ),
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
            outputSchema: toolSchema(
                Schema.Struct({
                    ...puzzleOutput.fields,
                    date: Schema.String.annotate({ format: 'date' }).check(Schema.isPattern(datePattern))
                })
            )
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
            inputSchema: toolSchema(Schema.Struct({ puzzle: puzzleInputSchema, difficulty: Schema.optionalKey(difficultySchema) })),
            outputSchema: puzzleOutputSchema
        },
        ({ puzzle, difficulty }) => playPuzzle(puzzle, difficulty)
    );
};
