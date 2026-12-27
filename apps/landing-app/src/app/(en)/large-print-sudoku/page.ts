import { largePrintSudokuPageMetadata } from "../../../printable/metadata/large-print-sudoku-page.metadata.ts";
import { LargePrintSudokuPage } from "../../../printable/screen/large-print-sudoku-page.screen.tsx";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(largePrintSudokuPageMetadata);

export default LargePrintSudokuPage;
