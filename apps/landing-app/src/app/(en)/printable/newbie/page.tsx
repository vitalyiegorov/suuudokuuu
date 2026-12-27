import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { printableNewbieSudokuPageMetadata } from "../../../../printable/metadata/printable-newbie-sudoku-page.metadata.ts";
import { PrintableNewbieSudokuPage } from "../../../../printable/screen/printable-newbie-sudoku-page.screen.tsx";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(printableNewbieSudokuPageMetadata);

const EnglishPrintableNewbieSudokuPage = () => (
  <PrintableNewbieSudokuPage locale={DEFAULT_LOCALE} />
);

export default EnglishPrintableNewbieSudokuPage;
