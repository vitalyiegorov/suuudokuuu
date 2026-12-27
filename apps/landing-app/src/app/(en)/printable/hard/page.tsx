import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { printableHardSudokuPageMetadata } from "../../../../printable/metadata/printable-hard-sudoku-page.metadata.ts";
import { PrintableHardSudokuPage } from "../../../../printable/screen/printable-hard-sudoku-page.screen.tsx";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(printableHardSudokuPageMetadata);

const EnglishPrintableHardSudokuPage = () => <PrintableHardSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishPrintableHardSudokuPage;
