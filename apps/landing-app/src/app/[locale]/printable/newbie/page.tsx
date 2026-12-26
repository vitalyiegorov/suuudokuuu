import { printableNewbieSudokuPageMetadata } from '../../../../printable/metadata/printable-newbie-sudoku-page.metadata.ts';
import { PrintableNewbieSudokuPage } from '../../../../printable/screen/printable-newbie-sudoku-page.screen.tsx';
import { buildLocaleStaticParams } from '../../../../seo/util/build-locale-static-params.util.ts';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { resolveLocaleSegment } from '../../../../seo/util/resolve-locale-segment.util.ts';

import type { Metadata } from 'next';

interface Props {
    params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(printableNewbieSudokuPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
    buildPageMetadata(printableNewbieSudokuPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedPrintableNewbieSudokuPage = async ({ params }: Props) => (
    <PrintableNewbieSudokuPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedPrintableNewbieSudokuPage;
