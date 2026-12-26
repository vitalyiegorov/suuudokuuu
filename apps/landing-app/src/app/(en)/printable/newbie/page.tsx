import { PrintableNewbieSudokuPage } from '../../../../printable/components/printable-newbie-sudoku-page/printable-newbie-sudoku-page.tsx';
import { DEFAULT_LOCALE } from '../../../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';

import { printableNewbieSudokuPageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(printableNewbieSudokuPageMetadata);

const EnglishPrintableNewbieSudokuPage = () => <PrintableNewbieSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishPrintableNewbieSudokuPage;
