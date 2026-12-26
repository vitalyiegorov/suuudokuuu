import { PrintableNightmareSudokuPage } from '../../../../printable/components/printable-nightmare-sudoku-page/printable-nightmare-sudoku-page.tsx';
import { DEFAULT_LOCALE } from '../../../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';

import { printableNightmareSudokuPageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(printableNightmareSudokuPageMetadata);

const EnglishPrintableNightmareSudokuPage = () => <PrintableNightmareSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishPrintableNightmareSudokuPage;
