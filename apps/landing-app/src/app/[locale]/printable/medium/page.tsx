import { printableMediumSudokuPageMetadata } from '../../../../printable/metadata/printable-medium-sudoku-page.metadata.ts';
import { PrintableMediumSudokuPage } from '../../../../printable/screen/printable-medium-sudoku-page.screen.tsx';
import { buildLocaleStaticParams } from '../../../../seo/util/build-locale-static-params.util.ts';
import { buildPageMetadata } from '../../../../seo/util/build-page-metadata.util.ts';
import { resolveLocaleSegment } from '../../../../seo/util/resolve-locale-segment.util.ts';

import type { Metadata } from 'next';

interface Props {
    params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(printableMediumSudokuPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
    buildPageMetadata(printableMediumSudokuPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedPrintableMediumSudokuPage = async ({ params }: Props) => (
    <PrintableMediumSudokuPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedPrintableMediumSudokuPage;
