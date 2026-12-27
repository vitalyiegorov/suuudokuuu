import { hellSudokuPageMetadata } from "../../../../difficulty/metadata/hell-sudoku-page.metadata.ts";
import { HellSudokuPage } from "../../../../difficulty/screen/hell-sudoku-page.screen.tsx";
import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(hellSudokuPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(hellSudokuPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedHellSudokuPage = async ({ params }: Props) => (
  <HellSudokuPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedHellSudokuPage;
