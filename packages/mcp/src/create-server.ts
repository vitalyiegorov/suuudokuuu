import { RESOURCE_MIME_TYPE, registerAppResource } from '@modelcontextprotocol/ext-apps/server';
import { McpServer } from '@modelcontextprotocol/server';
import * as Schema from 'effect/Schema';

import { BOARD_URI, READ_ONLY_ANNOTATIONS } from './constants/protocol.constant.js';
import { SITE_ORIGIN } from './constants/site.constant.js';
import { gridText, playUrlOutput, puzzleInput } from './constants/tool-input.constant.js';
import { appIconDataUri, boardHtml, version } from './generated/board.js';
import { nextHint } from './tools/next-hint.js';
import { registerPuzzleTools } from './tools/register-puzzle-tools.js';
import { solveSudoku } from './tools/solve-sudoku.js';
import { toolSchema } from './utils/tool-schema.util.js';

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
            inputSchema: toolSchema(Schema.Struct({ puzzle: puzzleInput })),
            outputSchema: toolSchema(
                Schema.Struct({
                    isValid: Schema.Boolean,
                    hasUniqueSolution: Schema.Boolean,
                    solution: Schema.optionalKey(Schema.String),
                    rating: Schema.optionalKey(Schema.Finite),
                    playUrl: Schema.optionalKey(playUrlOutput)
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
                    puzzle: puzzleInput,
                    progress: Schema.optionalKey(
                        gridText.annotate({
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
