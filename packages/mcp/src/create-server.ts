import { RESOURCE_MIME_TYPE, registerAppResource } from '@modelcontextprotocol/ext-apps/server';
import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';

import { BOARD_URI, READ_ONLY_ANNOTATIONS } from './constants/protocol.constant.js';
import { SITE_ORIGIN } from './constants/site.constant.js';
import { boardHtml, version } from './generated/board.js';
import { nextHint } from './tools/next-hint.js';
import { registerPuzzleTools } from './tools/register-puzzle-tools.js';
import { solveSudoku } from './tools/solve-sudoku.js';

const GRID_TEXT_MAX_LENGTH = 2000;
const gridText = z.string().max(GRID_TEXT_MAX_LENGTH);
const puzzleInput = gridText.describe('Sudoku grid with digits for clues and zeros or dots for blanks.');
const hintTargets = z.array(z.object({ cell: z.string(), digit: z.number().int() }));

export const createServer = (): McpServer => {
    const server = new McpServer(
        { name: 'suuudokuuu', title: 'Suuudokuuu', version },
        { instructions: 'Suuudokuuu provides playable Sudoku puzzles, a daily challenge, grid solving, and logical hints.' }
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
                progress: gridText.describe('Current 81-cell grid, including all original clues.').optional()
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

    registerAppResource(server, 'Sudoku board', BOARD_URI, { description: 'Playable Sudoku grid with a number pad and notes.' }, () => ({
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
                    'openai/widgetDomain': SITE_ORIGIN,
                    'openai/widgetCSP': { redirect_domains: [SITE_ORIGIN] }
                }
            }
        ]
    }));

    return server;
};
