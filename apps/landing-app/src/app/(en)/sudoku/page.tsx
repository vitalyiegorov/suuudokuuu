import { SudokuDifficultiesPage } from '../../../difficulty/components/sudoku-difficulties-page/sudoku-difficulties-page.tsx';
import { DEFAULT_LOCALE } from '../../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../../seo/utils/build-page-metadata.util.ts';

import { sudokuDifficultiesPageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(sudokuDifficultiesPageMetadata);

const EnglishSudokuDifficultiesPage = () => <SudokuDifficultiesPage locale={DEFAULT_LOCALE} />;

export default EnglishSudokuDifficultiesPage;
