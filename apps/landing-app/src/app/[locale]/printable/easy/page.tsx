import { printableEasySudokuPageMetadata } from '../../../../printable/metadata/printable-easy-sudoku-page.metadata.ts';
import { PrintableEasySudokuPage } from '../../../../printable/screen/printable-easy-sudoku-page.screen.tsx';
import { buildLocaleStaticParams } from '../../../../seo/util/build-locale-static-params.util.ts';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { resolveLocaleSegment } from '../../../../seo/util/resolve-locale-segment.util.ts';

import type { Metadata } from 'next';

interface Props {
    params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(printableEasySudokuPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
    buildPageMetadata(printableEasySudokuPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedPrintableEasySudokuPage = async ({ params }: Props) => (
    <PrintableEasySudokuPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedPrintableEasySudokuPage;
