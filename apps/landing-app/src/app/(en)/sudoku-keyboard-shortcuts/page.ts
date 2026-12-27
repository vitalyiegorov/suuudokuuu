import { sudokuKeyboardShortcutsPageMetadata } from "../../../product/metadata/sudoku-keyboard-shortcuts-page.metadata.ts";
import { SudokuKeyboardShortcutsPage } from "../../../product/screen/sudoku-keyboard-shortcuts-page.screen.tsx";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(sudokuKeyboardShortcutsPageMetadata);

export default SudokuKeyboardShortcutsPage;
