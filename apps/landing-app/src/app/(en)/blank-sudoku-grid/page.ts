import { blankSudokuGridPageMetadata } from '../../../printable/metadata/blank-sudoku-grid-page.metadata.ts';
import { BlankSudokuGridPage } from '../../../printable/screen/blank-sudoku-grid-page.screen.tsx';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(blankSudokuGridPageMetadata);

export default BlankSudokuGridPage;
