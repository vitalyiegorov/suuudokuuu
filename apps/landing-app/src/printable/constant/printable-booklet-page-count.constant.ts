import { countPrintableBookPages } from "../util/count-printable-book-pages.util.ts";

import { PRINTABLE_BOOKLET_PUZZLES_PER_PAGE } from "./printable-booklet-puzzles-per-page.constant.ts";

export const PRINTABLE_BOOKLET_PAGE_COUNT = countPrintableBookPages(
  PRINTABLE_BOOKLET_PUZZLES_PER_PAGE,
);
