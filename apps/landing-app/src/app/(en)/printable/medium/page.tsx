import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { printableMediumSudokuPageMetadata } from "../../../../printable/metadata/printable-medium-sudoku-page.metadata.ts";
import { PrintableMediumSudokuPage } from "../../../../printable/screen/printable-medium-sudoku-page.screen.tsx";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(printableMediumSudokuPageMetadata);

const EnglishPrintableMediumSudokuPage = () => (
  <PrintableMediumSudokuPage locale={DEFAULT_LOCALE} />
);

export default EnglishPrintableMediumSudokuPage;
