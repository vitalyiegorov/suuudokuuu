import { mediumSudokuPageMetadata } from "../../../../difficulty/metadata/medium-sudoku-page.metadata.ts";
import { MediumSudokuPage } from "../../../../difficulty/screen/medium-sudoku-page.screen.tsx";
import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(mediumSudokuPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(mediumSudokuPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedMediumSudokuPage = async ({ params }: Props) => (
  <MediumSudokuPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedMediumSudokuPage;
