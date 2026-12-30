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
    work: "The hardest sudokus (new thread), Silver Plate ratings",
    publisher: "Sudoku Players’ Forum",
    url: "http://forum.enjoysudoku.com/the-hardest-sudokus-new-thread-t6539-60.html",
  },
];

interface Props {
  locale: LocaleType;
}

export const SilverPlatePage = ({ locale }: Props) => {
  activateLocale(locale);

  return (
    <main>
      <PageHero>
        <FamousPuzzlePageHeader metadata={silverPlatePageMetadata} sources={SOURCES} />
        <FamousPuzzleBoard puzzle={FAMOUS_PUZZLES.SILVER_PLATE}>
          <Trans>Silver Plate, 21 givens, as listed on the Sudoku Players’ Forum.</Trans>
        </FamousPuzzleBoard>
        <FamousPuzzleFacts puzzle={FAMOUS_PUZZLES.SILVER_PLATE} />
        <div className="page-hero__details">
          <p>
            <Trans>
              Silver Plate is a 21-clue sudoku from the Sudoku Players’ Forum list of the hardest
              known puzzles, rated SE 11.5 there — a notch below the 11.9 grids at the very top and
              still far beyond anything a newspaper prints. Play it here, print it, or follow the
              engine’s solution further down.
            </Trans>
          </p>
        </div>
      </PageHero>
      <h2>
        <Trans>Where Silver Plate comes from</Trans>
      </h2>
      <p>
        <Trans>
          Like <Link href={buildLocalizedPagePath(kolkPageMetadata)}>Kolk</Link>, Silver Plate is
          one of the named grids in the forum’s long-running “hardest sudokus” thread, the list
          where solvers collect and rate the hardest grids they find. The figure here is the forum’s
          published rating, carried by the Suuudokuuu{" "}
          <Link href={buildLocalizedPagePath(infinitySudokuPageMetadata)}>Infinity</Link> corpus,
          not a Suuudokuuu measurement.
        </Trans>
      </p>
      <p>
        <Trans>
          Every other record grid is on the{" "}
          <Link href={buildLocalizedPagePath(hardestSudokuPuzzlesPageMetadata)}>
            hardest sudoku puzzles
          </Link>{" "}
          page.
        </Trans>
      </p>
      <h2 id="solution">
        <Trans>The Silver Plate solution, step by step</Trans>
      </h2>
      <FamousPuzzleWalkthrough puzzle={FAMOUS_PUZZLES.SILVER_PLATE} />
      <Sources entries={SOURCES} />
    </main>
  );
};
