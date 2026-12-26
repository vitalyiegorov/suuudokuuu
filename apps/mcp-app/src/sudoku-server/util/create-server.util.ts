import { RESOURCE_MIME_TYPE, registerAppResource } from '@modelcontextprotocol/ext-apps/server';
import { McpServer } from '@modelcontextprotocol/server';
import * as Schema from 'effect/Schema';

import { SITE_ORIGIN } from '../../@generic/constant/site-origin.constant.ts';
import { appIconDataUri, boardHtml, version } from '../../generated/board.ts';
import { BOARD_URI } from '../constant/board-uri.constant.ts';
import { READ_ONLY_ANNOTATIONS } from '../constant/read-only-annotations.constant.ts';
import { gridTextSchema } from '../schema/grid-text.schema.ts';
import { playUrlOutputSchema } from '../schema/play-url-output.schema.ts';
import { puzzleInputSchema } from '../schema/puzzle-input.schema.ts';

import { nextHint } from './next-hint.util.ts';
import { registerPuzzleTools } from './register-puzzle-tools.util.ts';
import { solveSudoku } from './solve-sudoku.util.ts';
import { toolSchema } from './tool-schema.util.ts';

const hintTargets = Schema.Array(Schema.Struct({ cell: Schema.String, digit: Schema.Int }));
const hintOutput = toolSchema(
    Schema.Struct({
        technique: Schema.optionalKey(Schema.String),
        targets: Schema.optionalKey(hintTargets),
        steps: Schema.Array(
            Schema.Struct({
                technique: Schema.String,
                kind: Schema.Literals(['elimination', 'placement']),
                targets: hintTargets
            })
        ),
        explanation: Schema.String
    })
);

const WIDGET_DESCRIPTION =
    'An interactive Sudoku board the player already sees and plays: grid, number pad, notes, timer, mistakes, step-by-step hints, and new puzzles. Do not redraw the grid in text.';

export const createServer = (): McpServer => {
    const server = new McpServer(
        {
            name: 'suuudokuuu',
            title: 'Suuudokuuu',
            version,
            websiteUrl: SITE_ORIGIN,
            icons: [{ src: appIconDataUri, mimeType: 'image/png', sizes: ['256x256'] }]
        },
        {
            instructions:
                'Suuudokuuu provides playable Sudoku puzzles, a daily challenge, grid solving, and logical hints. new_sudoku, daily_sudoku, and play_sudoku open an interactive board; where it is shown, never redraw the grid in chat.'
        }
    );

    registerPuzzleTools(server);

    server.registerTool(
        'solve_sudoku',
        {
            title: 'Solve Sudoku',
            description:
                'Checks a pasted Sudoku grid for validity and uniqueness, and returns the solution and SE rating for a unique grid.',
            annotations: READ_ONLY_ANNOTATIONS,
            inputSchema: toolSchema(Schema.Struct({ puzzle: puzzleInputSchema })),
            outputSchema: toolSchema(
                Schema.Struct({
                    isValid: Schema.Boolean,
                    hasUniqueSolution: Schema.Boolean,
                    solution: Schema.optionalKey(Schema.String),
                    rating: Schema.optionalKey(Schema.Finite),
                    playUrl: Schema.optionalKey(playUrlOutputSchema)
                })
            )
        },
        ({ puzzle }) => solveSudoku(puzzle)
    );

    server.registerTool(
        'next_hint',
        {
            title: 'Next Sudoku Hint',
            description: 'Explains the next logical placement on a Sudoku grid, including candidate eliminations along the way.',
            annotations: READ_ONLY_ANNOTATIONS,
            inputSchema: toolSchema(
                Schema.Struct({
                    puzzle: puzzleInputSchema,
                    progress: Schema.optionalKey(
                        gridTextSchema.annotate({
                            description:
                                "The player's current 81-cell grid from the Suuudokuuu board, including the original clues. The board shares it with you after the player's moves; pass the latest one so the hint fits their game."
                        })
                    )
                })
            ),
            outputSchema: hintOutput
        },
        ({ puzzle, progress }) => nextHint(puzzle, progress)
    );

    registerAppResource(server, 'Sudoku board', BOARD_URI, { description: WIDGET_DESCRIPTION }, () => ({
        contents: [
            {
                uri: BOARD_URI,
                mimeType: RESOURCE_MIME_TYPE,
                text: boardHtml,
                _meta: {
                    ui: {
                        prefersBorder: true,
                        csp: { connectDomains: [], resourceDomains: [] }
                    },
                    'openai/widgetDescription': WIDGET_DESCRIPTION,
                    'openai/widgetPrefersBorder': true,
                    'openai/widgetDomain': SITE_ORIGIN,
                    'openai/widgetCSP': { redirect_domains: [SITE_ORIGIN] }
                }
            }
        ]
    }));

    return server;
};
