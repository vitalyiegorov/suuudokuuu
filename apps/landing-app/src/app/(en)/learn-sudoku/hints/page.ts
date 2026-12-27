import { sudokuHintsDemoPageMetadata } from "../../../../lesson/metadata/sudoku-hints-demo-page.metadata.ts";
import { SudokuHintsDemoPage } from "../../../../lesson/screen/sudoku-hints-demo-page.screen.tsx";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(sudokuHintsDemoPageMetadata);

export default SudokuHintsDemoPage;
