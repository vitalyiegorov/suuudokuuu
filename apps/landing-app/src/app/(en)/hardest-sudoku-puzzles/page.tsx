import { hardestSudokuPuzzlesPageMetadata } from "../../../famous-puzzle/metadata/hardest-sudoku-puzzles-page.metadata.ts";
import { HardestSudokuPuzzlesPage } from "../../../famous-puzzle/screen/hardest-sudoku-puzzles-page.screen.tsx";
import { DEFAULT_LOCALE } from "../../../i18n/constant/default-locale.constant.ts";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(hardestSudokuPuzzlesPageMetadata);

const EnglishHardestSudokuPuzzlesPage = () => <HardestSudokuPuzzlesPage locale={DEFAULT_LOCALE} />;

export default EnglishHardestSudokuPuzzlesPage;
