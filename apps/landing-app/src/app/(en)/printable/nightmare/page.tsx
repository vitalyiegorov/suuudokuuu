import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { printableNightmareSudokuPageMetadata } from "../../../../printable/metadata/printable-nightmare-sudoku-page.metadata.ts";
import { PrintableNightmareSudokuPage } from "../../../../printable/screen/printable-nightmare-sudoku-page.screen.tsx";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(printableNightmareSudokuPageMetadata);

const EnglishPrintableNightmareSudokuPage = () => (
  <PrintableNightmareSudokuPage locale={DEFAULT_LOCALE} />
);

export default EnglishPrintableNightmareSudokuPage;
