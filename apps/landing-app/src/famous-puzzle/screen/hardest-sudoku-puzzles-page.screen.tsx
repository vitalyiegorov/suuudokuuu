import { Trans } from "@lingui/react/macro";
import { SE_RATING_CEILING } from "@suuudokuuu/rating";
import Link from "next/link";

import { homePageMetadata } from "../../home/metadata/home-page.metadata.ts";
import { activateLocale } from "../../i18n/util/activate-locale.util.ts";
import { sudokuDifficultyRatingPageMetadata } from "../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts";
import { ArticleSchema } from "../../seo/component/article-schema.component.tsx";
import { PuzzleBoardTable } from "../../puzzle/component/puzzle-board-table.component.tsx";
import { PageHeader } from "../../seo/component/page-header.component.tsx";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { FamousPuzzleBoard } from "../component/famous-puzzle-board.component.tsx";
import { HardestSudokuPuzzlesFaq } from "../component/hardest-sudoku-puzzles-faq.component.tsx";
import { HardestSudokuPuzzlesReasoning } from "../component/hardest-sudoku-puzzles-reasoning.component.tsx";
import { HardestSudokuPuzzlesSummary } from "../component/hardest-sudoku-puzzles-summary.component.tsx";
import { HardestSudokuPuzzlesTable } from "../component/hardest-sudoku-puzzles-table.component.tsx";
import { FAMOUS_PUZZLES } from "../constant/famous-puzzles.constant.ts";
import { aiEscargotPageMetadata } from "../metadata/ai-escargot-page.metadata.ts";
import { easterMonsterPageMetadata } from "../metadata/easter-monster-page.metadata.ts";
import { everestPageMetadata } from "../metadata/everest-page.metadata.ts";
import { goldenNuggetPageMetadata } from "../metadata/golden-nugget-page.metadata.ts";
import { hardestSudokuPuzzlesPageMetadata } from "../metadata/hardest-sudoku-puzzles-page.metadata.ts";
import { kolkPageMetadata } from "../metadata/kolk-page.metadata.ts";
import { platinumBlondePageMetadata } from "../metadata/platinum-blonde-page.metadata.ts";
import { silverPlatePageMetadata } from "../metadata/silver-plate-page.metadata.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

interface Props {
  locale: LocaleType;
}

export const HardestSudokuPuzzlesPage = ({ locale }: Props) => {
  activateLocale(locale);

  const breadcrumbs = [
    { label: <Trans>Home</Trans>, path: buildLocalizedPagePath(homePageMetadata) },
    { label: <Trans>Hardest sudoku puzzles</Trans> },
  ];

  return (
    <main>
      <ArticleSchema metadata={hardestSudokuPuzzlesPageMetadata} />
      <PageHero>
        <PageHeader metadata={hardestSudokuPuzzlesPageMetadata} breadcrumbs={breadcrumbs} />
        <p className="page-hero__lead">
          <Trans>Everest, Golden Nugget and Kolk are the hardest, each rated 11.9 out of 12.</Trans>
        </p>
        <FamousPuzzleBoard puzzle={FAMOUS_PUZZLES.EVEREST}>
          <Trans>Arto Inkala’s “Everest” (2012), 21 givens, commonly rated around SE 11.9.</Trans>
        </FamousPuzzleBoard>
        <div className="page-hero__details">
          <HardestSudokuPuzzlesTable />
        </div>
      </PageHero>
      <HardestSudokuPuzzlesSummary />
      <p>
        <Trans>
          The hardest sudoku puzzles in the world are not the ones with the fewest clues. They are a
          small set of hand-crafted or computer-searched grids built specifically to defeat every
          named human solving technique, leaving only long forcing chains and speculative trial
          branches to close them out. Clue count decides how much a puzzle gives you up front; it
          says almost nothing about how far you have to reason once the easy placements run out, and
          every puzzle on this page proves it.
        </Trans>
      </p>
      <p>
        <Trans>
          Researchers rate that reasoning depth with SE (Sudoku Explainer), a community-standard
          1.0–12.0 scale that scores a puzzle by the hardest technique its optimal solve path
          requires — our{" "}
          <Link href={buildLocalizedPagePath(sudokuDifficultyRatingPageMetadata)}>
            sudoku difficulty rating guide
          </Link>{" "}
          explains how the technique ladder becomes a number. Suuudokuuu does rate every puzzle it
          generates, but our source-available rater prices the ladder only as far as forcing chains
          and reports {SE_RATING_CEILING} with a ceiling flag above that — so it returns that same
          figure for every puzzle below. The values quoted here are attributed to their publishers
          and to the sudoku-solving community that maintains SE-based difficulty trackers, not to
          our own rater — no single figure below is a Suuudokuuu measurement, and different SE
          implementations are known to disagree by several tenths at this end of the scale, which is
          why we attribute rather than link to one disputed number.
        </Trans>
      </p>
      <h2>
        <Trans>The most difficult sudoku puzzles ever published</Trans>
      </h2>
      <p>
        <Trans>
          Every grid below is printed as its source publishes it, and each has exactly one solution.
          The SE ratings are the figures the source or the solving community attributes to each
          puzzle; where no source publishes one, we quote none.
        </Trans>
      </p>
      <h3>{FAMOUS_PUZZLES.AI_ESCARGOT.name} (2006)</h3>
      <div className="famous-puzzle-thumbnail">
        <PuzzleBoardTable
          givens={FAMOUS_PUZZLES.AI_ESCARGOT.givens}
          label={FAMOUS_PUZZLES.AI_ESCARGOT.name}
        />
      </div>
      <p>
        <Trans>
          Finnish mathematician Arto Inkala published AI Escargot in late 2006 and called it the
          world’s hardest sudoku. The 23 givens trace a spiral across the grid, which is where the
          name comes from — “escargot” is French for snail. Rated at roughly SE 10.6, it needs
          chains and forcing logic well beyond the fish and wing patterns that finish most “expert”
          puzzles, and it remains the puzzle most people mean when they first ask about the hardest
          sudoku ever made. Source:{" "}
          <a href="https://www.sudokuwiki.org/Escargot">SudokuWiki, “AI Escargot”</a>.
        </Trans>
      </p>
      <p>
        <Trans>
          <Link href={buildLocalizedPagePath(aiEscargotPageMetadata)}>Play AI Escargot online</Link>
          , print it and read its step-by-step solution.
        </Trans>
      </p>
      <h3>{FAMOUS_PUZZLES.EASTER_MONSTER.name}</h3>
      <div className="famous-puzzle-thumbnail">
        <PuzzleBoardTable
          givens={FAMOUS_PUZZLES.EASTER_MONSTER.givens}
          label={FAMOUS_PUZZLES.EASTER_MONSTER.name}
        />
      </div>
      <p>
        <Trans>
          Easter Monster comes from the solving community’s lists of the hardest known puzzles, and
          it is famous less for a number than for a result: Bob Hanson and Dave Marans published a
          complete logical solution for it in 2008, and SudokuOne calls it perhaps the most
          difficult sudoku solved without a computer solver. Its givens form an almost symmetrical
          pattern, and that symmetry is what lets a human-sized proof exist at all. Sources:{" "}
          <a href="https://www.stolaf.edu/people/hansonr/sudoku/easter_monster.htm">
            Hanson and Marans, “Easter Monster”
          </a>{" "}
          and{" "}
          <a href="https://www.sudokuone.com/sweb/extra/easter/a_em.htm">
            SudokuOne, “A General Sudoku Logic”
          </a>
          .
        </Trans>
      </p>
      <p>
        <Trans>
          <Link href={buildLocalizedPagePath(easterMonsterPageMetadata)}>
            Play Easter Monster online, print it and read its step-by-step solution
          </Link>
          .
        </Trans>
      </p>
      <h3>{FAMOUS_PUZZLES.GOLDEN_NUGGET.name}</h3>
      <div className="famous-puzzle-thumbnail">
        <PuzzleBoardTable
          givens={FAMOUS_PUZZLES.GOLDEN_NUGGET.givens}
          label={FAMOUS_PUZZLES.GOLDEN_NUGGET.name}
        />
      </div>
      <p>
        <Trans>
          Golden Nugget is an extreme puzzle posted to the Sudoku Players’ Forum as an open
          challenge, built for maximum resistance to logical solving. It is commonly cited at SE
          11.9, level with Everest at the top of the scale, though — as with every puzzle at this
          end — the exact figure moves depending on which rater produced it. Source:{" "}
          <a href="http://forum.enjoysudoku.com/golden-nugget-challenge-t35955.html">
            Sudoku Players’ Forum, “Golden Nugget challenge”
          </a>
          .
        </Trans>
      </p>
      <p>
        <Trans>
          <Link href={buildLocalizedPagePath(goldenNuggetPageMetadata)}>
            Play Golden Nugget online, print it and read its step-by-step solution
          </Link>
          .
        </Trans>
      </p>
      <h3>{FAMOUS_PUZZLES.PLATINUM_BLONDE.name}</h3>
      <div className="famous-puzzle-thumbnail">
        <PuzzleBoardTable
          givens={FAMOUS_PUZZLES.PLATINUM_BLONDE.givens}
          label={FAMOUS_PUZZLES.PLATINUM_BLONDE.name}
        />
      </div>
      <p>
        <Trans>
          Platinum Blonde is a computer-generated puzzle built specifically to push the SE scale,
          commonly cited at roughly SE 10.9. Its 21 givens run in a band from the top-right corner
          to the bottom-left, so the opening looks deceptively open — the difficulty only shows up
          once ordinary subset and fish techniques run out and the solve has to fall back on chains
          and coloring nets that span the whole board at once. Source:{" "}
          <a href="https://groups.google.com/g/sci.math/c/HXZfuNub7Cs">
            sci.math, “Platinum Blonde”
          </a>
          .
        </Trans>
      </p>
      <p>
        <Trans>
          <Link href={buildLocalizedPagePath(platinumBlondePageMetadata)}>
            Play Platinum Blonde online, print it and read its step-by-step solution
          </Link>
          .
        </Trans>
      </p>
      <h3>
        <Trans>Inkala’s Everest (2012)</Trans>
      </h3>
      <p>
        <Trans>
          Arto Inkala followed AI Escargot with a second puzzle in 2012, again promoted as the
          world’s hardest sudoku. The solving community nicknamed it “Everest,” and independent
          raters place it at roughly SE 11.9 — noticeably higher than AI Escargot, and high enough
          that different SE implementations disagree by several tenths depending on which chain
          types they model. Source:{" "}
          <a href="https://www.sudokuwiki.org/Arto_Inkala_Sudoku">
            SudokuWiki, “Arto Inkala Sudoku”
          </a>
          .
        </Trans>
      </p>
      <p>
        <Trans>
          <Link href={buildLocalizedPagePath(everestPageMetadata)}>
            Play Everest online, print it and read its step-by-step solution
          </Link>
          .
        </Trans>
      </p>
      <h3>
        <Trans>More record puzzles: Kolk and Silver Plate</Trans>
      </h3>
      <p>
        <Trans>
          Two more named grids from the Sudoku Players’ Forum list of the hardest known puzzles have
          their own pages, each playable, printable and solved step by step by the same engine as
          the five above: <Link href={buildLocalizedPagePath(kolkPageMetadata)}>Kolk</Link>, rated
          SE 11.9 on that list, and{" "}
          <Link href={buildLocalizedPagePath(silverPlatePageMetadata)}>Silver Plate</Link>, rated SE
          11.5.
        </Trans>
      </p>
      <HardestSudokuPuzzlesReasoning />
      <HardestSudokuPuzzlesFaq />
    </main>
  );
};
