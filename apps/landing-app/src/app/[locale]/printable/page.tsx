import { printableSudokuPageMetadata } from '../../../printable/metadata/printable-sudoku-page.metadata.ts';
import { PrintableSudokuPage } from '../../../printable/screen/printable-sudoku-page.screen.tsx';
import { buildLocaleStaticParams } from '../../../seo/util/build-locale-static-params.util.ts';
import { buildPageMetadata } from '../../../seo/util/build-page-metadata.util.ts';
import { resolveLocaleSegment } from '../../../seo/util/resolve-locale-segment.util.ts';

import type { Metadata } from 'next';

interface Props {
    params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(printableSudokuPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
    buildPageMetadata(printableSudokuPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedPrintableSudokuPage = async ({ params }: Props) => (
    <PrintableSudokuPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedPrintableSudokuPage;
