import { PRINTABLE_BOOKLET_PUZZLES_PER_PAGE } from "../constant/printable-booklet-puzzles-per-page.constant.ts";

import type { PrintableLayoutType } from "../type/printable-layout.type.ts";

export const buildPrintableFileName = (bookName: string, layout: PrintableLayoutType): string =>
  layout === PRINTABLE_BOOKLET_PUZZLES_PER_PAGE
    ? `${bookName}.pdf`
    : `${bookName}-${layout}-per-page.pdf`;
