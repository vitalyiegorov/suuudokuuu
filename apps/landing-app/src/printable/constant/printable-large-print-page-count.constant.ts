import { PRINTABLE_COVER_PAGE_COUNT } from './printable-cover-page-count.constant.ts';
import { PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE } from './printable-large-print-puzzles-per-page.constant.ts';
import { PRINTABLE_LARGE_PRINT_SIZE } from './printable-large-print-size.constant.ts';
import { PRINTABLE_LARGE_PRINT_SOLUTIONS_PER_PAGE } from './printable-large-print-solutions-per-page.constant.ts';

export const PRINTABLE_LARGE_PRINT_PAGE_COUNT =
    PRINTABLE_COVER_PAGE_COUNT +
    Math.ceil(PRINTABLE_LARGE_PRINT_SIZE / PRINTABLE_LARGE_PRINT_PUZZLES_PER_PAGE) +
    Math.ceil(PRINTABLE_LARGE_PRINT_SIZE / PRINTABLE_LARGE_PRINT_SOLUTIONS_PER_PAGE);
