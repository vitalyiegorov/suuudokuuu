import { HellSudokuPage } from '../../../../difficulty/components/hell-sudoku-page/hell-sudoku-page.tsx';
import { DEFAULT_LOCALE } from '../../../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';

import { hellSudokuPageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(hellSudokuPageMetadata);

const EnglishHellSudokuPage = () => <HellSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishHellSudokuPage;
