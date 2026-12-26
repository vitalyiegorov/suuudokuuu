import { encodeSharedPuzzle } from '@suuudokuuu/encoder';

import { SITE_ORIGIN } from '../../@generic/constant/site-origin.constant.ts';

export const sharedPuzzleUrl = (puzzle: Parameters<typeof encodeSharedPuzzle>[0]): string =>
    `${SITE_ORIGIN}/shared/${encodeSharedPuzzle(puzzle)}`;
