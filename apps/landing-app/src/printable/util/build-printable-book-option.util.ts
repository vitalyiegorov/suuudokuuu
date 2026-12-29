import { PRINTABLE_LAYOUTS } from "../constant/printable-layouts.constant.ts";

import { buildPrintableFileName } from "./build-printable-file-name.util.ts";
import { resolvePrintablePath } from "./resolve-printable-path.util.ts";

import type { PrintableBookOptionInterface } from "../interface/printable-book-option.interface.ts";

const PREVIEW_PUZZLE_COUNT = Math.max(...PRINTABLE_LAYOUTS);

export const buildPrintableBookOption = ({
  fileName,
  label,
  puzzles,
  title,
}: Pick<PrintableBookOptionInterface, "fileName" | "label" | "title"> & {
  readonly puzzles: readonly string[];
}): PrintableBookOptionInterface => ({
  fileName,
  files: {
    1: resolvePrintablePath(buildPrintableFileName(fileName, 1)),
    2: resolvePrintablePath(buildPrintableFileName(fileName, 2)),
    4: resolvePrintablePath(buildPrintableFileName(fileName, 4)),
    6: resolvePrintablePath(buildPrintableFileName(fileName, 6)),
  },
  label,
  previewPuzzles: puzzles.slice(0, PREVIEW_PUZZLE_COUNT),
  title,
});
