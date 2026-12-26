import { NightmareSudokuPage } from '../../../../difficulty/components/nightmare-sudoku-page/nightmare-sudoku-page.tsx';
import { DEFAULT_LOCALE } from '../../../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';

import { nightmareSudokuPageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(nightmareSudokuPageMetadata);

const EnglishNightmareSudokuPage = () => <NightmareSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishNightmareSudokuPage;
