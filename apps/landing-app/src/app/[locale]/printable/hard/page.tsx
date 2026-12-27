import { printableHardSudokuPageMetadata } from '../../../../printable/metadata/printable-hard-sudoku-page.metadata.ts';
import { PrintableHardSudokuPage } from '../../../../printable/screen/printable-hard-sudoku-page.screen.tsx';
import { buildLocaleStaticParams } from '../../../../seo/util/build-locale-static-params.util.ts';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { resolveLocaleSegment } from '../../../../seo/util/resolve-locale-segment.util.ts';

import type { Metadata } from 'next';

interface Props {
    params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(printableHardSudokuPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
    buildPageMetadata(printableHardSudokuPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedPrintableHardSudokuPage = async ({ params }: Props) => (
    <PrintableHardSudokuPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedPrintableHardSudokuPage;
