import { learnSudokuPageMetadata } from '../../../lesson/metadata/learn-sudoku-page.metadata.ts';
import { LearnSudokuPage } from '../../../lesson/screen/learn-sudoku-page.screen.tsx';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(learnSudokuPageMetadata);

export default LearnSudokuPage;
