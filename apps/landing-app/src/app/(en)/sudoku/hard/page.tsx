import { HardSudokuPage } from '../../../../difficulty/components/hard-sudoku-page/hard-sudoku-page.tsx';
import { DEFAULT_LOCALE } from '../../../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';

import { hardSudokuPageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(hardSudokuPageMetadata);

const EnglishHardSudokuPage = () => <HardSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishHardSudokuPage;
