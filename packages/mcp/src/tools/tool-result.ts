import { encodeSharedPuzzle } from '@suuudokuuu/encoder';

import { SITE_ORIGIN } from '../constants/site.constant.js';

import type { CallToolResult, TextContent } from '@modelcontextprotocol/server';

export const toolText = (text: string): TextContent => ({ type: 'text', text });

export const toolError = (text: string): CallToolResult => ({ isError: true, content: [toolText(text)] });

export const sharedPuzzleUrl = (puzzle: Parameters<typeof encodeSharedPuzzle>[0]): string =>
    `${SITE_ORIGIN}/shared/${encodeSharedPuzzle(puzzle)}`;
