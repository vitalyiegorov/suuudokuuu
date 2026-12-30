import { Trans } from "@lingui/react/macro";
import Link from "next/link";

import { infinitySudokuPageMetadata } from "../../difficulty/metadata/infinity-sudoku-page.metadata.ts";
import { activateLocale } from "../../i18n/util/activate-locale.util.ts";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { Sources } from "../../seo/component/sources.component.tsx";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { FamousPuzzleBoard } from "../component/famous-puzzle-board.component.tsx";
import { FamousPuzzleFacts } from "../component/famous-puzzle-facts.component.tsx";
import { FamousPuzzlePageHeader } from "../component/famous-puzzle-page-header.component.tsx";
import { FamousPuzzleWalkthrough } from "../component/famous-puzzle-walkthrough.component.tsx";
import { FAMOUS_PUZZLES } from "../constant/famous-puzzles.constant.ts";
import { goldenNuggetPageMetadata } from "../metadata/golden-nugget-page.metadata.ts";
import { hardestSudokuPuzzlesPageMetadata } from "../metadata/hardest-sudoku-puzzles-page.metadata.ts";
import { kolkPageMetadata } from "../metadata/kolk-page.metadata.ts";
import { silverPlatePageMetadata } from "../metadata/silver-plate-page.metadata.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

const SOURCES = [
  {
    work: "The hardest sudokus (new thread)",
    publisher: "Sudoku Players’ Forum",
    url: "http://forum.enjoysudoku.com/the-hardest-sudokus-new-thread-t6539.html",
  },
  {
    work: "The hardest sudokus (new thread), named puzzles",
    publisher: "Sudoku Players’ Forum",
    url: "http://forum.enjoysudoku.com/the-hardest-sudokus-new-thread-t6539-1545.html",
  },
];

interface Props {
  locale: LocaleType;
}

export const KolkPage = ({ locale }: Props) => {
  activateLocale(locale);

  return (
    <main>
      <PageHero>
        <FamousPuzzlePageHeader metadata={kolkPageMetadata} sources={SOURCES} />
        <FamousPuzzleBoard puzzle={FAMOUS_PUZZLES.KOLK}>
          <Trans>Kolk, 22 givens, as listed on the Sudoku Players’ Forum.</Trans>
        </FamousPuzzleBoard>
        <FamousPuzzleFacts puzzle={FAMOUS_PUZZLES.KOLK} />
        <div className="page-hero__details">
          <p>
            <Trans>
              Kolk is a 22-clue sudoku from the Sudoku Players’ Forum list of the hardest known
              puzzles, where it is rated SE 11.9 — the same top-of-scale figure as{" "}
              <Link href={buildLocalizedPagePath(goldenNuggetPageMetadata)}>Golden Nugget</Link>. It
              never had the newspaper fame of AI Escargot, which makes it a good test of whether a
              famous name or the grid itself is what makes a puzzle hard. Play it here, print it, or
              follow the engine’s solution.
            </Trans>
          </p>
        </div>
      </PageHero>
      <h2>
        <Trans>Where Kolk comes from</Trans>
      </h2>
      <p>
        <Trans>
          The forum’s “hardest sudokus” thread is the long-running list where solvers collect and
          rate the hardest grids they find, and Kolk is one of the named grids on it. Its rating is
          the forum’s published figure, carried by the Suuudokuuu{" "}
          <Link href={buildLocalizedPagePath(infinitySudokuPageMetadata)}>Infinity</Link> corpus,
          not a Suuudokuuu measurement.
        </Trans>
      </p>
      <p>
        <Trans>
          Compare it with{" "}
          <Link href={buildLocalizedPagePath(silverPlatePageMetadata)}>Silver Plate</Link> from the
          same list, or browse every record grid on the{" "}
          <Link href={buildLocalizedPagePath(hardestSudokuPuzzlesPageMetadata)}>
            hardest sudoku puzzles
          </Link>{" "}
          page.
        </Trans>
      </p>
      <h2 id="solution">
        <Trans>The Kolk solution, step by step</Trans>
      </h2>
      <FamousPuzzleWalkthrough puzzle={FAMOUS_PUZZLES.KOLK} />
      <Sources entries={SOURCES} />
    </main>
  );
};
