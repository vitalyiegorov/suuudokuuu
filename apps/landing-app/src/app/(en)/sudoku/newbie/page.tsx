import { NewbieSudokuPage } from '../../../../difficulty/components/newbie-sudoku-page/newbie-sudoku-page.tsx';
import { DEFAULT_LOCALE } from '../../../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';

import { newbieSudokuPageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(newbieSudokuPageMetadata);

const EnglishNewbieSudokuPage = () => <NewbieSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishNewbieSudokuPage;
