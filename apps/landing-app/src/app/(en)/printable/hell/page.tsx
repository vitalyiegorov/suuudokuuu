import { DEFAULT_LOCALE } from '../../../../i18n/constant/default-locale.constant.ts';
import { printableHellSudokuPageMetadata } from '../../../../printable/metadata/printable-hell-sudoku-page.metadata.ts';
import { PrintableHellSudokuPage } from '../../../../printable/screen/printable-hell-sudoku-page.screen.tsx';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(printableHellSudokuPageMetadata);

const EnglishPrintableHellSudokuPage = () => <PrintableHellSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishPrintableHellSudokuPage;
