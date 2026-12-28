import { hardestSudokuPuzzlesPageMetadata } from "../../../famous-puzzle/metadata/hardest-sudoku-puzzles-page.metadata.ts";
import { HardestSudokuPuzzlesPage } from "../../../famous-puzzle/screen/hardest-sudoku-puzzles-page.screen.tsx";
import { buildLocaleStaticParams } from "../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../seo/util/resolve-locale-segment.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () => buildLocaleStaticParams(hardestSudokuPuzzlesPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(hardestSudokuPuzzlesPageMetadata, resolveLocaleSegment((await params).locale));

const LocalizedHardestSudokuPuzzlesPage = async ({ params }: Props) => (
  <HardestSudokuPuzzlesPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedHardestSudokuPuzzlesPage;
