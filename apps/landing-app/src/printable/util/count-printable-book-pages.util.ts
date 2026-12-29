import { PRINTABLE_BOOKLET_SIZE } from "../constant/printable-booklet-size.constant.ts";
import { PRINTABLE_SOLUTIONS_PER_PAGE } from "../constant/printable-solutions-per-page.constant.ts";

import type { PrintableLayoutType } from "../type/printable-layout.type.ts";

const COVER_PAGE_COUNT = 1;

export const countPrintableBookPages = (layout: PrintableLayoutType): number =>
  COVER_PAGE_COUNT +
  Math.ceil(PRINTABLE_BOOKLET_SIZE / layout) +
  Math.ceil(PRINTABLE_BOOKLET_SIZE / PRINTABLE_SOLUTIONS_PER_PAGE[layout]);
