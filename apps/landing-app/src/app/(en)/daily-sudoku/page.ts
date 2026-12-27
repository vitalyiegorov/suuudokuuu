import { dailySudokuPageMetadata } from "../../../daily/metadata/daily-sudoku-page.metadata.ts";
import { DailySudokuPage } from "../../../daily/screen/daily-sudoku-page.screen.tsx";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(dailySudokuPageMetadata);

export default DailySudokuPage;
