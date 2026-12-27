import { seventeenClueSudokuPageMetadata } from "../../../rating/metadata/seventeen-clue-sudoku-page.metadata.ts";
import { SeventeenClueSudokuPage } from "../../../rating/screen/seventeen-clue-sudoku-page.screen.tsx";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(seventeenClueSudokuPageMetadata);

export default SeventeenClueSudokuPage;
