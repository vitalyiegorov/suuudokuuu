import { RESOURCE_MIME_TYPE, registerAppResource } from '@modelcontextprotocol/ext-apps/server';
import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';

import { BOARD_URI, READ_ONLY_ANNOTATIONS } from './constants/protocol.constant.js';
import { SITE_ORIGIN } from './constants/site.constant.js';
import { puzzleInput, gridText } from './constants/tool-input.constant.js';
import { appIconDataUri, boardHtml, version } from './generated/board.js';
import { nextHint } from './tools/next-hint.js';
import { registerPuzzleTools } from './tools/register-puzzle-tools.js';
import { solveSudoku } from './tools/solve-sudoku.js';

const hintTargets = z.array(z.object({ cell: z.string(), digit: z.number().int() }));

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
            inputSchema: z.object({ puzzle: puzzleInput }),
            outputSchema: z.object({
                isValid: z.boolean(),
                hasUniqueSolution: z.boolean(),
                solution: z.string().optional(),
                rating: z.number().optional(),
                playUrl: z.url().optional()
            })
        },
        ({ puzzle }) => solveSudoku(puzzle)
    );

    server.registerTool(
        'next_hint',
        {
            title: 'Next Sudoku Hint',
            description: 'Explains the next logical placement on a Sudoku grid, including candidate eliminations along the way.',
            annotations: READ_ONLY_ANNOTATIONS,
            inputSchema: z.object({
                puzzle: puzzleInput,
                progress: gridText
                    .describe(
                        "The player's current 81-cell grid from the Suuudokuuu board, including the original clues. The board shares it with you after the player's moves; pass the latest one so the hint fits their game."
                    )
                    .optional()
            }),
            outputSchema: z.object({
                technique: z.string().optional(),
                targets: hintTargets.optional(),
                steps: z.array(z.object({ technique: z.string(), kind: z.enum(['elimination', 'placement']), targets: hintTargets })),
                explanation: z.string()
            })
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
