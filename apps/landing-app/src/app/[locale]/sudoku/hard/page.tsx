import { hardSudokuPageMetadata } from '../../../(en)/sudoku/hard/metadata.ts';
import { HardSudokuPage } from '../../../../difficulty/components/hard-sudoku-page/hard-sudoku-page.tsx';
import { buildLocaleStaticParams } from '../../../../seo/utils/build-locale-static-params.util.ts';
import { buildPageMetadata } from '../../../../seo/utils/build-page-metadata.util.ts';
import { resolveLocaleSegment } from '../../../../seo/utils/resolve-locale-segment.util.ts';

import type { Metadata } from 'next';

interface Props {
    params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(hardSudokuPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
    buildPageMetadata(hardSudokuPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedHardSudokuPage = async ({ params }: Props) => <HardSudokuPage locale={resolveLocaleSegment((await params).locale)} />;

export default LocalizedHardSudokuPage;
