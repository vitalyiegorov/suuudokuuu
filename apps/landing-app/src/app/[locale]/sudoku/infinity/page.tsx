import { infinitySudokuPageMetadata } from '../../../../difficulty/metadata/infinity-sudoku-page.metadata.ts';
import { InfinitySudokuPage } from '../../../../difficulty/screen/infinity-sudoku-page.screen.tsx';
import { buildLocaleStaticParams } from '../../../../seo/util/build-locale-static-params.util.ts';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { resolveLocaleSegment } from '../../../../seo/util/resolve-locale-segment.util.ts';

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
