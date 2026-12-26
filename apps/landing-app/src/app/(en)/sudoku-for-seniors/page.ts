import { sudokuForSeniorsPageMetadata } from '../../../product/metadata/sudoku-for-seniors-page.metadata.ts';
import { SudokuForSeniorsPage } from '../../../product/screen/sudoku-for-seniors-page.screen.tsx';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(sudokuForSeniorsPageMetadata);

export default SudokuForSeniorsPage;
