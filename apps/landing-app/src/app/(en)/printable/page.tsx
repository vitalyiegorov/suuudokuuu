import { PrintableSudokuPage } from '../../../printable/components/printable-sudoku-page/printable-sudoku-page.tsx';
import { DEFAULT_LOCALE } from '../../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../../seo/utils/build-page-metadata.util.ts';

import { printableSudokuPageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(printableSudokuPageMetadata);

const EnglishPrintableSudokuPage = () => <PrintableSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishPrintableSudokuPage;
