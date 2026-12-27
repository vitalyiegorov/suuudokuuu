import { nightmareSudokuPageMetadata } from '../../../../difficulty/metadata/nightmare-sudoku-page.metadata.ts';
import { NightmareSudokuPage } from '../../../../difficulty/screen/nightmare-sudoku-page.screen.tsx';
import { buildLocaleStaticParams } from '../../../../seo/util/build-locale-static-params.util.ts';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { resolveLocaleSegment } from '../../../../seo/util/resolve-locale-segment.util.ts';

import type { Metadata } from 'next';

interface Props {
    params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(nightmareSudokuPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
    buildPageMetadata(nightmareSudokuPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedNightmareSudokuPage = async ({ params }: Props) => (
    <NightmareSudokuPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedNightmareSudokuPage;
