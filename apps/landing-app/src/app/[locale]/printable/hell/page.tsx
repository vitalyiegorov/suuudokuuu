import { printableHellSudokuPageMetadata } from '../../../../printable/metadata/printable-hell-sudoku-page.metadata.ts';
import { PrintableHellSudokuPage } from '../../../../printable/screen/printable-hell-sudoku-page.screen.tsx';
import { buildLocaleStaticParams } from '../../../../seo/util/build-locale-static-params.util.ts';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { resolveLocaleSegment } from '../../../../seo/util/resolve-locale-segment.util.ts';

import type { Metadata } from 'next';

interface Props {
    params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(printableHellSudokuPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
    buildPageMetadata(printableHellSudokuPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedPrintableHellSudokuPage = async ({ params }: Props) => (
    <PrintableHellSudokuPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedPrintableHellSudokuPage;
