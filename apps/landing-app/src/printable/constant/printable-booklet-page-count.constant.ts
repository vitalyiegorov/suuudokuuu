import { PRINTABLE_BOOKLET_PUZZLES_PER_PAGE } from './printable-booklet-puzzles-per-page.constant.ts';
import { PRINTABLE_BOOKLET_SIZE } from './printable-booklet-size.constant.ts';
import { PRINTABLE_BOOKLET_SOLUTIONS_PER_PAGE } from './printable-booklet-solutions-per-page.constant.ts';
import { PRINTABLE_COVER_PAGE_COUNT } from './printable-cover-page-count.constant.ts';

export const PRINTABLE_BOOKLET_PAGE_COUNT =
    PRINTABLE_COVER_PAGE_COUNT +
    Math.ceil(PRINTABLE_BOOKLET_SIZE / PRINTABLE_BOOKLET_PUZZLES_PER_PAGE) +
    Math.ceil(PRINTABLE_BOOKLET_SIZE / PRINTABLE_BOOKLET_SOLUTIONS_PER_PAGE);
