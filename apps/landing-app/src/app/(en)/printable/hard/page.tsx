import { PrintableHardSudokuPage } from '../../../../printable/components/printable-hard-sudoku-page/printable-hard-sudoku-page.tsx';
import { DEFAULT_LOCALE } from '../../../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';

import { printableHardSudokuPageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(printableHardSudokuPageMetadata);

const EnglishPrintableHardSudokuPage = () => <PrintableHardSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishPrintableHardSudokuPage;
