import { hardestSudokuPuzzlesPageMetadata } from "../../../famous-puzzle/metadata/hardest-sudoku-puzzles-page.metadata.ts";
import { HardestSudokuPuzzlesPage } from "../../../famous-puzzle/screen/hardest-sudoku-puzzles-page.screen.tsx";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(hardestSudokuPuzzlesPageMetadata);

export default HardestSudokuPuzzlesPage;
