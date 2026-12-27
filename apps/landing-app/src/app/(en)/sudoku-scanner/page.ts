import { sudokuScannerPageMetadata } from '../../../product/metadata/sudoku-scanner-page.metadata.ts';
import { SudokuScannerPage } from '../../../product/screen/sudoku-scanner-page.screen.tsx';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(sudokuScannerPageMetadata);

export default SudokuScannerPage;
