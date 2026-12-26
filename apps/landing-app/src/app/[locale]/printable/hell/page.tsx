import { printableHellSudokuPageMetadata } from '../../../(en)/printable/hell/metadata.ts';
import { PrintableHellSudokuPage } from '../../../../printable/components/printable-hell-sudoku-page/printable-hell-sudoku-page.tsx';
import { buildLocaleStaticParams } from '../../../../seo/utils/build-locale-static-params.util.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';
import { resolveLocaleSegment } from '../../../../seo/utils/resolve-locale-segment.util.ts';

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
