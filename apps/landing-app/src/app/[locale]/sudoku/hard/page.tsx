import { hardSudokuPageMetadata } from "../../../../difficulty/metadata/hard-sudoku-page.metadata.ts";
import { HardSudokuPage } from "../../../../difficulty/screen/hard-sudoku-page.screen.tsx";
import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(hardSudokuPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(hardSudokuPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedHardSudokuPage = async ({ params }: Props) => (
  <HardSudokuPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedHardSudokuPage;
