import { sudokuCluesVsDifficultyPageMetadata } from '../../../../rating/metadata/sudoku-clues-vs-difficulty-page.metadata.ts';
import { SudokuCluesVsDifficultyPage } from '../../../../rating/screen/sudoku-clues-vs-difficulty-page.screen.tsx';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(sudokuCluesVsDifficultyPageMetadata);

export default SudokuCluesVsDifficultyPage;
