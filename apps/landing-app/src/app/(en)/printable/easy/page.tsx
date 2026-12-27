import { DEFAULT_LOCALE } from "../../../../i18n/constant/default-locale.constant.ts";
import { printableEasySudokuPageMetadata } from "../../../../printable/metadata/printable-easy-sudoku-page.metadata.ts";
import { PrintableEasySudokuPage } from "../../../../printable/screen/printable-easy-sudoku-page.screen.tsx";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

export const metadata: Metadata = buildPageMetadata(printableEasySudokuPageMetadata);

const EnglishPrintableEasySudokuPage = () => <PrintableEasySudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishPrintableEasySudokuPage;
