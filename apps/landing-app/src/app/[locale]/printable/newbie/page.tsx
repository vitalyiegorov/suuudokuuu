import { printableNewbieSudokuPageMetadata } from '../../../(en)/printable/newbie/metadata.ts';
import { PrintableNewbieSudokuPage } from '../../../../printable/components/printable-newbie-sudoku-page/printable-newbie-sudoku-page.tsx';
import { buildLocaleStaticParams } from '../../../../seo/utils/build-locale-static-params.util.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';
import { resolveLocaleSegment } from '../../../../seo/utils/resolve-locale-segment.util.ts';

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
