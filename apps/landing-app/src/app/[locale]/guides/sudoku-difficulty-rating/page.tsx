import { sudokuDifficultyRatingPageMetadata } from "../../../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts";
import { SudokuDifficultyRatingPage } from "../../../../rating/screen/sudoku-difficulty-rating-page.screen.tsx";
import { buildLocaleStaticParams } from "../../../../seo/util/build-locale-static-params.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";
import { resolveLocaleSegment } from "../../../../seo/util/resolve-locale-segment.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ locale: string }>;
}

export const generateStaticParams = () =>
  buildLocaleStaticParams(sudokuDifficultyRatingPageMetadata);

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(
    sudokuDifficultyRatingPageMetadata,
    resolveLocaleSegment((await params).locale),
  );

const LocalizedSudokuDifficultyRatingPage = async ({ params }: Props) => (
  <SudokuDifficultyRatingPage locale={resolveLocaleSegment((await params).locale)} />
);

export default LocalizedSudokuDifficultyRatingPage;
