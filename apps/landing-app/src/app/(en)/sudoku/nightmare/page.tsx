import { nightmareSudokuPageMetadata } from '../../../../difficulty/metadata/nightmare-sudoku-page.metadata.ts';
import { NightmareSudokuPage } from '../../../../difficulty/screen/nightmare-sudoku-page.screen.tsx';
import { DEFAULT_LOCALE } from '../../../../i18n/constant/default-locale.constant.ts';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(nightmareSudokuPageMetadata);

const EnglishNightmareSudokuPage = () => <NightmareSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishNightmareSudokuPage;
