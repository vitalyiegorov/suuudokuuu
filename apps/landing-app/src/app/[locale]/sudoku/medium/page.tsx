import { mediumSudokuPageMetadata } from '../../../(en)/sudoku/medium/metadata.ts';
import { MediumSudokuPage } from '../../../../difficulty/components/medium-sudoku-page/medium-sudoku-page.tsx';
import { buildLocaleStaticParams } from '../../../../seo/utils/build-locale-static-params.util.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';
import { resolveLocaleSegment } from '../../../../seo/utils/resolve-locale-segment.util.ts';

import type { Metadata } from 'next';

interface Props {
    params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(mediumSudokuPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
    buildPageMetadata(mediumSudokuPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedMediumSudokuPage = async ({ params }: Props) => <MediumSudokuPage locale={resolveLocaleSegment((await params).locale)} />;

export default LocalizedMediumSudokuPage;
