import { newbieSudokuPageMetadata } from '../../../../difficulty/metadata/newbie-sudoku-page.metadata.ts';
import { NewbieSudokuPage } from '../../../../difficulty/screen/newbie-sudoku-page.screen.tsx';
import { DEFAULT_LOCALE } from '../../../../i18n/constant/default-locale.constant.ts';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(newbieSudokuPageMetadata);

const EnglishNewbieSudokuPage = () => <NewbieSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishNewbieSudokuPage;
