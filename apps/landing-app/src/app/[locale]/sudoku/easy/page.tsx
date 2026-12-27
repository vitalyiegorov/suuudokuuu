import { easySudokuPageMetadata } from "../../../../difficulty/metadata/easy-sudoku-page.metadata.ts";
import { EasySudokuPage } from "../../../../difficulty/screen/easy-sudoku-page.screen.tsx";
import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(easySudokuPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(easySudokuPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedEasySudokuPage = async ({ params }: Props) => (
  <EasySudokuPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedEasySudokuPage;
