import { easySudokuPageMetadata } from '../../../../difficulty/metadata/easy-sudoku-page.metadata.ts';
import { EasySudokuPage } from '../../../../difficulty/screen/easy-sudoku-page.screen.tsx';
import { DEFAULT_LOCALE } from '../../../../i18n/constant/default-locale.constant.ts';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(easySudokuPageMetadata);

const EnglishEasySudokuPage = () => <EasySudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishEasySudokuPage;
