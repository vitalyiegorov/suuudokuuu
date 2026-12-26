import { sudokuTipsPageMetadata } from '../../../lesson/metadata/sudoku-tips-page.metadata.ts';
import { SudokuTipsPage } from '../../../lesson/screen/sudoku-tips-page.screen.tsx';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(sudokuTipsPageMetadata);

export default SudokuTipsPage;
