import { PRINTABLE_BOOKLET_PUZZLES_PER_PAGE } from './printable-booklet-puzzles-per-page.constant.ts';
import { PRINTABLE_BOOKLET_SIZE } from './printable-booklet-size.constant.ts';
import { PRINTABLE_BOOKLET_SOLUTIONS_PER_PAGE } from './printable-booklet-solutions-per-page.constant.ts';

const COVER_PAGE_COUNT = 1;

export const PRINTABLE_BOOKLET_PAGE_COUNT =
    COVER_PAGE_COUNT +
    Math.ceil(PRINTABLE_BOOKLET_SIZE / PRINTABLE_BOOKLET_PUZZLES_PER_PAGE) +
    Math.ceil(PRINTABLE_BOOKLET_SIZE / PRINTABLE_BOOKLET_SOLUTIONS_PER_PAGE);
