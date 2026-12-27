import { sudokuReplayPageMetadata } from "../../../../lesson/metadata/sudoku-replay-page.metadata.ts";
import { SudokuReplayPage } from "../../../../lesson/screen/sudoku-replay-page.screen.tsx";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(sudokuReplayPageMetadata);

export default SudokuReplayPage;
