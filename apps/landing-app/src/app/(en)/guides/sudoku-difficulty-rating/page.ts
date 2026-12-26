import { sudokuDifficultyRatingPageMetadata } from '../../../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts';
import { SudokuDifficultyRatingPage } from '../../../../rating/screen/sudoku-difficulty-rating-page.screen.tsx';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(sudokuDifficultyRatingPageMetadata);

export default SudokuDifficultyRatingPage;
