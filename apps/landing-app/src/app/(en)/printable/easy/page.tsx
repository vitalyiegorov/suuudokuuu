import { PrintableEasySudokuPage } from '../../../../printable/components/printable-easy-sudoku-page/printable-easy-sudoku-page.tsx';
import { DEFAULT_LOCALE } from '../../../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';

import { printableEasySudokuPageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(printableEasySudokuPageMetadata);

const EnglishPrintableEasySudokuPage = () => <PrintableEasySudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishPrintableEasySudokuPage;
