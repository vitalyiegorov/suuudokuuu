import { createHash } from 'node:crypto';

import { RESOURCE_MIME_TYPE, registerAppResource } from '@modelcontextprotocol/ext-apps/server';
import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';

import { BOARD_URI, READ_ONLY_ANNOTATIONS } from './constants/protocol.constant.js';
import { SITE_ORIGIN } from './constants/site.constant.js';
import { boardHtml, version } from './generated/board.js';
import { nextHint } from './tools/next-hint.js';
import { registerPuzzleTools } from './tools/register-puzzle-tools.js';
import { solveSudoku } from './tools/solve-sudoku.js';

const DOMAIN_HASH_LENGTH = 32;
const CLAUDE_DOMAIN = `${createHash('sha256')
    .update(`${SITE_ORIGIN}/mcp`)
    .digest('hex')
    .slice(0, DOMAIN_HASH_LENGTH)}.claudemcpcontent.com`;
const puzzleInput = z.string().describe('Sudoku grid with digits for clues and zeros or dots for blanks.');

export const createServer = (request: Request): McpServer => {
    const hostSignature = `${request.headers.get('user-agent') ?? ''} ${request.headers.get('origin') ?? ''}`;
    const domain = /\b(?:claude|anthropic)\b/iu.test(hostSignature) ? CLAUDE_DOMAIN : SITE_ORIGIN;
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
            description: 'Explains the next logical placement or candidate elimination on a Sudoku grid.',
            annotations: READ_ONLY_ANNOTATIONS,
            inputSchema: z.object({
                puzzle: puzzleInput,
                progress: z.string().describe('Current 81-cell grid, including all original clues.').optional()
            }),
            outputSchema: z.object({
                technique: z.string().optional(),
                targets: z.array(z.object({ cell: z.string(), digit: z.number().int() })).optional(),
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
                        domain,
                        prefersBorder: true,
                        csp: { connectDomains: [], resourceDomains: [] }
                    },
                    'openai/widgetCSP': { redirect_domains: [SITE_ORIGIN] }
                }
            }
        ]
    }));

    return server;
};
