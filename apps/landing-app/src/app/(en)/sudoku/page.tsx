import { sudokuDifficultiesPageMetadata } from "../../../difficulty/metadata/sudoku-difficulties-page.metadata.ts";
import { SudokuDifficultiesPage } from "../../../difficulty/screen/sudoku-difficulties-page.screen.tsx";
import { DEFAULT_LOCALE } from "../../../i18n/constant/default-locale.constant.ts";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(sudokuDifficultiesPageMetadata);

const EnglishSudokuDifficultiesPage = () => <SudokuDifficultiesPage locale={DEFAULT_LOCALE} />;

export default EnglishSudokuDifficultiesPage;
