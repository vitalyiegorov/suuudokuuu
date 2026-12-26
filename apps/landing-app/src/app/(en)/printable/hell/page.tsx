import { PrintableHellSudokuPage } from '../../../../printable/components/printable-hell-sudoku-page/printable-hell-sudoku-page.tsx';
import { DEFAULT_LOCALE } from '../../../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';

import { printableHellSudokuPageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(printableHellSudokuPageMetadata);

const EnglishPrintableHellSudokuPage = () => <PrintableHellSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishPrintableHellSudokuPage;
