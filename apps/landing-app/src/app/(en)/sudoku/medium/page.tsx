import { MediumSudokuPage } from '../../../../difficulty/components/medium-sudoku-page/medium-sudoku-page.tsx';
import { DEFAULT_LOCALE } from '../../../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';

import { mediumSudokuPageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(mediumSudokuPageMetadata);

const EnglishMediumSudokuPage = () => <MediumSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishMediumSudokuPage;
