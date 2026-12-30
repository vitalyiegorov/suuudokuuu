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
import { Sources } from "../../seo/component/sources.component.tsx";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { FamousPuzzleBoard } from "../component/famous-puzzle-board.component.tsx";
import { FamousPuzzleRatingSource } from "../component/famous-puzzle-rating-source.component.tsx";
import { HardestSudokuPuzzlesFaq } from "../component/hardest-sudoku-puzzles-faq.component.tsx";
import { HardestSudokuPuzzlesMore } from "../component/hardest-sudoku-puzzles-more.component.tsx";
import { HardestSudokuPuzzlesReasoning } from "../component/hardest-sudoku-puzzles-reasoning.component.tsx";
import { HardestSudokuPuzzlesSummary } from "../component/hardest-sudoku-puzzles-summary.component.tsx";
import { HardestSudokuPuzzlesTable } from "../component/hardest-sudoku-puzzles-table.component.tsx";
import { FAMOUS_PUZZLES } from "../constant/famous-puzzles.constant.ts";
import { aiEscargotPageMetadata } from "../metadata/ai-escargot-page.metadata.ts";
import { easterMonsterPageMetadata } from "../metadata/easter-monster-page.metadata.ts";
import { everestPageMetadata } from "../metadata/everest-page.metadata.ts";
import { goldenNuggetPageMetadata } from "../metadata/golden-nugget-page.metadata.ts";
import { hardestSudokuPuzzlesPageMetadata } from "../metadata/hardest-sudoku-puzzles-page.metadata.ts";
import { platinumBlondePageMetadata } from "../metadata/platinum-blonde-page.metadata.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

const SOURCES = [
  {
    work: "AI Escargot",
    publisher: "SudokuWiki",
    url: "https://www.sudokuwiki.org/Escargot",
  },
  {
    work: "Arto Inkala Sudoku",
    publisher: "SudokuWiki",
    url: "https://www.sudokuwiki.org/Arto_Inkala_Sudoku",
  },
  {
    work: "Easter Monster",
    publisher: "Bob Hanson and Dave Marans",
    url: "https://www.stolaf.edu/people/hansonr/sudoku/easter_monster.htm",
  },
  {
    work: "A General Sudoku Logic",
    publisher: "SudokuOne",
    url: "https://www.sudokuone.com/sweb/extra/easter/a_em.htm",
  },
  {
    work: "Golden Nugget challenge",
    publisher: "Sudoku Players’ Forum",
    url: "http://forum.enjoysudoku.com/golden-nugget-challenge-t35955.html",
  },
  {
    work: "Platinum Blonde",
    publisher: "sci.math",
    url: "https://groups.google.com/g/sci.math/c/HXZfuNub7Cs",
  },
  {
    work: "The hardest sudokus (new thread)",
    publisher: "Sudoku Players’ Forum",
    url: "http://forum.enjoysudoku.com/the-hardest-sudokus-new-thread-t6539.html",
  },
  {
    work: "The hardest sudokus (new thread), July 2012",
    publisher: "Sudoku Players’ Forum",
    url: "http://forum.enjoysudoku.com/the-hardest-sudokus-new-thread-t6539-420.html",
  },
  {
    work: "The hardest sudokus",
    publisher: "Sudoku Players’ Forum",
    url: "http://forum.enjoysudoku.com/the-hardest-sudokus-t4212.html",
  },
  {
    work: "Hardest sudoku database, June 2011 (copy on GitHub)",
    publisher: "Sudoku Players’ Forum",
    url: "https://github.com/alexdej/hodoku-py/blob/8ba1922d42409ba524270f35f0480facc3d7091c/tests/testdata/HardestDatabase110626.txt",
  },
  {
    work: "The Chaos Within Sudoku",
    publisher: "Scientific Reports",
    url: "https://www.nature.com/articles/srep00725",
  },
];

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
      <ArticleSchema metadata={hardestSudokuPuzzlesPageMetadata} sources={SOURCES} />
      <PageHero>
        <PageHeader metadata={hardestSudokuPuzzlesPageMetadata} breadcrumbs={breadcrumbs} />
        <p className="page-hero__lead">
          <Trans>Golden Nugget and Kolk are the hardest, each rated 11.9 out of 12.</Trans>
        </p>
        <FamousPuzzleBoard puzzle={FAMOUS_PUZZLES.GOLDEN_NUGGET}>
          <Trans>Golden Nugget, 21 givens, as posted to the Sudoku Players’ Forum.</Trans>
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
          name comes from — “escargot” is French for snail. Rated at roughly SE 10.5, it needs
          chains and forcing logic well beyond the fish and wing patterns that finish most “expert”
          puzzles, and it remains the puzzle most people mean when they first ask about the hardest
          sudoku ever made. Source:{" "}
          <a href="https://www.sudokuwiki.org/Escargot">SudokuWiki, “AI Escargot”</a>.
        </Trans>{" "}
        <FamousPuzzleRatingSource url="http://forum.enjoysudoku.com/the-hardest-sudokus-t4212.html" />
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
      <p>
        <Trans>
          Golden Nugget is an extreme puzzle posted to the Sudoku Players’ Forum as an open
          challenge, built for maximum resistance to logical solving. It is commonly cited at SE
          11.9, level with Kolk at the top of the scale, though — as with every puzzle at this end —
          the exact figure moves depending on which rater produced it. Source:{" "}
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
          commonly cited at roughly SE 10.6. Its 21 givens run in a band from the top-right corner
          to the bottom-left, so the opening looks deceptively open — the difficulty only shows up
          once ordinary subset and fish techniques run out and the solve has to fall back on chains
          and coloring nets that span the whole board at once. Source:{" "}
          <a href="https://groups.google.com/g/sci.math/c/HXZfuNub7Cs">
            sci.math, “Platinum Blonde”
          </a>
          .
        </Trans>{" "}
        <FamousPuzzleRatingSource url="https://github.com/alexdej/hodoku-py/blob/8ba1922d42409ba524270f35f0480facc3d7091c/tests/testdata/HardestDatabase110626.txt" />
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
      <div className="famous-puzzle-thumbnail">
        <PuzzleBoardTable
          givens={FAMOUS_PUZZLES.EVEREST.givens}
          label={FAMOUS_PUZZLES.EVEREST.name}
        />
      </div>
      <p>
        <Trans>
          Arto Inkala followed AI Escargot with a second puzzle in 2012, again promoted as the
          world’s hardest sudoku. The solving community nicknamed it “Everest,” and the Sudoku
          Players’ Forum rates it SE 10.7 — a little above AI Escargot, and well below Golden Nugget
          and Kolk at 11.9. Source:{" "}
          <a href="https://www.sudokuwiki.org/Arto_Inkala_Sudoku">
            SudokuWiki, “Arto Inkala Sudoku”
          </a>
          .
        </Trans>{" "}
        <FamousPuzzleRatingSource url="http://forum.enjoysudoku.com/the-hardest-sudokus-new-thread-t6539-420.html" />
      </p>
      <p>
        <Trans>
          <Link href={buildLocalizedPagePath(everestPageMetadata)}>
            Play Everest online, print it and read its step-by-step solution
          </Link>
          .
        </Trans>
      </p>
      <HardestSudokuPuzzlesMore />
      <HardestSudokuPuzzlesReasoning />
      <HardestSudokuPuzzlesFaq />
      <Sources entries={SOURCES} />
    </main>
  );
};
