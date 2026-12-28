import { Trans } from "@lingui/react/macro";
import Link from "next/link";

import { infinitySudokuPageMetadata } from "../../difficulty/metadata/infinity-sudoku-page.metadata.ts";
import { activateLocale } from "../../i18n/util/activate-locale.util.ts";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { FamousPuzzleBoard } from "../component/famous-puzzle-board.component.tsx";
import { FamousPuzzlePageHeader } from "../component/famous-puzzle-page-header.component.tsx";
import { FamousPuzzleWalkthrough } from "../component/famous-puzzle-walkthrough.component.tsx";
import { FAMOUS_PUZZLES } from "../constant/famous-puzzles.constant.ts";
import { hardestSudokuPuzzlesPageMetadata } from "../metadata/hardest-sudoku-puzzles-page.metadata.ts";
import { kolkPageMetadata } from "../metadata/kolk-page.metadata.ts";
import { silverPlatePageMetadata } from "../metadata/silver-plate-page.metadata.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

interface Props {
  locale: LocaleType;
}

export const SilverPlatePage = ({ locale }: Props) => {
  activateLocale(locale);

  return (
    <main>
      <FamousPuzzlePageHeader metadata={silverPlatePageMetadata} />
      <p>
        <Trans>
          Silver Plate is a 21-clue sudoku from the Sudoku Players’ Forum list of the hardest known
          puzzles, rated SE 11.5 there — a notch below the 11.9 grids at the very top and still far
          beyond anything a newspaper prints. Play it below, print it, or follow the engine’s
          solution further down.
        </Trans>
      </p>
      <FamousPuzzleBoard puzzle={FAMOUS_PUZZLES.SILVER_PLATE}>
        <Trans>Silver Plate, 21 givens, as listed on the Sudoku Players’ Forum.</Trans>
      </FamousPuzzleBoard>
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
          Source:{" "}
          <a href="http://forum.enjoysudoku.com/the-hardest-sudokus-new-thread-t6539.html">
            Sudoku Players’ Forum, “The hardest sudokus (new thread)”
          </a>
          . Every other record grid is on the{" "}
          <Link href={buildLocalizedPagePath(hardestSudokuPuzzlesPageMetadata)}>
            hardest sudoku puzzles
          </Link>{" "}
          page.
        </Trans>
      </p>
      <h2>
        <Trans>The Silver Plate solution, step by step</Trans>
      </h2>
      <FamousPuzzleWalkthrough puzzle={FAMOUS_PUZZLES.SILVER_PLATE} />
    </main>
  );
};
