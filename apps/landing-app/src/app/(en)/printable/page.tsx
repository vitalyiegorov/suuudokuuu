import { DEFAULT_LOCALE } from '../../../i18n/constant/default-locale.constant.ts';
import { printableSudokuPageMetadata } from '../../../printable/metadata/printable-sudoku-page.metadata.ts';
import { PrintableSudokuPage } from '../../../printable/screen/printable-sudoku-page.screen.tsx';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(printableSudokuPageMetadata);

const EnglishPrintableSudokuPage = () => <PrintableSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishPrintableSudokuPage;
