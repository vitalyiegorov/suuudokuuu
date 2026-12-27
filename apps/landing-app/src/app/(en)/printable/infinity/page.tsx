import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { printableInfinitySudokuPageMetadata } from "../../../../printable/metadata/printable-infinity-sudoku-page.metadata.ts";
import { PrintableInfinitySudokuPage } from "../../../../printable/screen/printable-infinity-sudoku-page.screen.tsx";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(printableInfinitySudokuPageMetadata);

const EnglishPrintableInfinitySudokuPage = () => (
  <PrintableInfinitySudokuPage locale={DEFAULT_LOCALE} />
);

export default EnglishPrintableInfinitySudokuPage;
