import { InfinitySudokuPage } from '../../../../difficulty/components/infinity-sudoku-page/infinity-sudoku-page.tsx';
import { DEFAULT_LOCALE } from '../../../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';

import { infinitySudokuPageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(infinitySudokuPageMetadata);

const EnglishInfinitySudokuPage = () => <InfinitySudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishInfinitySudokuPage;
