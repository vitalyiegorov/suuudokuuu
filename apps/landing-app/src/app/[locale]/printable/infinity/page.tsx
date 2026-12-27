import { printableInfinitySudokuPageMetadata } from "../../../../printable/metadata/printable-infinity-sudoku-page.metadata.ts";
import { PrintableInfinitySudokuPage } from "../../../../printable/screen/printable-infinity-sudoku-page.screen.tsx";
import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () =>
  buildLocaleStaticParams(printableInfinitySudokuPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(
    printableInfinitySudokuPageMetadata,
    resolveLocaleSegment((await params).locale),
  );

const LocalizedPrintableInfinitySudokuPage = async ({ params }: Props) => (
  <PrintableInfinitySudokuPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedPrintableInfinitySudokuPage;
