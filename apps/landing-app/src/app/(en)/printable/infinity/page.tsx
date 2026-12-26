import { PrintableInfinitySudokuPage } from '../../../../printable/components/printable-infinity-sudoku-page/printable-infinity-sudoku-page.tsx';
import { DEFAULT_LOCALE } from '../../../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';

import { printableInfinitySudokuPageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(printableInfinitySudokuPageMetadata);

const EnglishPrintableInfinitySudokuPage = () => <PrintableInfinitySudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishPrintableInfinitySudokuPage;
