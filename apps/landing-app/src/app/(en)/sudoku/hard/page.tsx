import { hardSudokuPageMetadata } from '../../../../difficulty/metadata/hard-sudoku-page.metadata.ts';
import { HardSudokuPage } from '../../../../difficulty/screen/hard-sudoku-page.screen.tsx';
import { DEFAULT_LOCALE } from '../../../../i18n/constant/default-locale.constant.ts';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(hardSudokuPageMetadata);

const EnglishHardSudokuPage = () => <HardSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishHardSudokuPage;
