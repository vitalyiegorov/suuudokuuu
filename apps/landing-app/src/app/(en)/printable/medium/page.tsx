import { PrintableMediumSudokuPage } from '../../../../printable/components/printable-medium-sudoku-page/printable-medium-sudoku-page.tsx';
import { DEFAULT_LOCALE } from '../../../../seo/constants/site.constant.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';

import { printableMediumSudokuPageMetadata } from './metadata.ts';

import type { Metadata } from 'next';

export const metadata: Metadata = buildPageMetadata(printableMediumSudokuPageMetadata);

const EnglishPrintableMediumSudokuPage = () => <PrintableMediumSudokuPage locale={DEFAULT_LOCALE} />;

export default EnglishPrintableMediumSudokuPage;
