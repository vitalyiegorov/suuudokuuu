import { printableNightmareSudokuPageMetadata } from "../../../../printable/metadata/printable-nightmare-sudoku-page.metadata.ts";
import { PrintableNightmareSudokuPage } from "../../../../printable/screen/printable-nightmare-sudoku-page.screen.tsx";
import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () =>
  buildLocaleStaticParams(printableNightmareSudokuPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(
    printableNightmareSudokuPageMetadata,
    resolveLocaleSegment((await params).locale),
  );

const LocalizedPrintableNightmareSudokuPage = async ({ params }: Props) => (
  <PrintableNightmareSudokuPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedPrintableNightmareSudokuPage;
