import { infinitySudokuPageMetadata } from '../../../(en)/sudoku/infinity/metadata.ts';
import { InfinitySudokuPage } from '../../../../difficulty/components/infinity-sudoku-page/infinity-sudoku-page.tsx';
import { buildLocaleStaticParams } from '../../../../seo/utils/build-locale-static-params.util.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';
import { resolveLocaleSegment } from '../../../../seo/utils/resolve-locale-segment.util.ts';

import type { Metadata } from 'next';

interface Props {
    params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(infinitySudokuPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
    buildPageMetadata(infinitySudokuPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedInfinitySudokuPage = async ({ params }: Props) => (
    <InfinitySudokuPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedInfinitySudokuPage;
