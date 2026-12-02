import { encodeSharedPuzzle } from '@suuudokuuu/encoder';

import { SITE_ORIGIN } from '../constants/site.constant.js';

export const sharedPuzzleUrl = (puzzle: Parameters<typeof encodeSharedPuzzle>[0]): string =>
    `${SITE_ORIGIN}/shared/${encodeSharedPuzzle(puzzle)}`;
