import { printableEasySudokuPageMetadata } from '../../../(en)/printable/easy/metadata.ts';
import { PrintableEasySudokuPage } from '../../../../printable/components/printable-easy-sudoku-page/printable-easy-sudoku-page.tsx';
import { buildLocaleStaticParams } from '../../../../seo/utils/build-locale-static-params.util.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';
import { resolveLocaleSegment } from '../../../../seo/utils/resolve-locale-segment.util.ts';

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
