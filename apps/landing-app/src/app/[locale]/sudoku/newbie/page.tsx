import { newbieSudokuPageMetadata } from "../../../../difficulty/metadata/newbie-sudoku-page.metadata.ts";
import { NewbieSudokuPage } from "../../../../difficulty/screen/newbie-sudoku-page.screen.tsx";
import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(newbieSudokuPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(newbieSudokuPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedNewbieSudokuPage = async ({ params }: Props) => (
  <NewbieSudokuPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedNewbieSudokuPage;
