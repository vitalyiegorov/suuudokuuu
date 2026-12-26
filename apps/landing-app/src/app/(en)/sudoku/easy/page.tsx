import { EasySudokuPage } from '../../../../difficulty/components/easy-sudoku-page/easy-sudoku-page.tsx';
import { DEFAULT_LOCALE } from '../../../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';

import { easySudokuPageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(easySudokuPageMetadata);

const EnglishEasySudokuPage = () => <EasySudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishEasySudokuPage;
