import { sudokuDifficultiesPageMetadata } from '../../../difficulty/metadata/sudoku-difficulties-page.metadata.ts';
import { SudokuDifficultiesPage } from '../../../difficulty/screen/sudoku-difficulties-page.screen.tsx';
import { buildLocaleStaticParams } from '../../../seo/util/build-locale-static-params.util.ts';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';
import { resolveLocaleSegment } from '../../../seo/util/resolve-locale-segment.util.ts';

import type { Metadata } from 'next';

interface Props {
    params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(sudokuDifficultiesPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
    buildPageMetadata(sudokuDifficultiesPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedSudokuDifficultiesPage = async ({ params }: Props) => (
    <SudokuDifficultiesPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedSudokuDifficultiesPage;
