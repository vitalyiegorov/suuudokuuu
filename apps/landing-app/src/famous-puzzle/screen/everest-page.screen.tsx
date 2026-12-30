import { Trans } from "@lingui/react/macro";
import Link from "next/link";

import { infinitySudokuPageMetadata } from "../../difficulty/metadata/infinity-sudoku-page.metadata.ts";
import { activateLocale } from "../../i18n/util/activate-locale.util.ts";
import { sudokuDifficultyRatingPageMetadata } from "../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { Sources } from "../../seo/component/sources.component.tsx";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { FamousPuzzleBoard } from "../component/famous-puzzle-board.component.tsx";
import { FamousPuzzleFacts } from "../component/famous-puzzle-facts.component.tsx";
import { FamousPuzzlePageHeader } from "../component/famous-puzzle-page-header.component.tsx";
import { FamousPuzzleWalkthrough } from "../component/famous-puzzle-walkthrough.component.tsx";
import { FAMOUS_PUZZLES } from "../constant/famous-puzzles.constant.ts";
import { aiEscargotPageMetadata } from "../metadata/ai-escargot-page.metadata.ts";
import { everestPageMetadata } from "../metadata/everest-page.metadata.ts";
import { hardestSudokuPuzzlesPageMetadata } from "../metadata/hardest-sudoku-puzzles-page.metadata.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

const SOURCES = [
  {
    work: "Arto Inkala Sudoku",
    publisher: "SudokuWiki",
    url: "https://www.sudokuwiki.org/Arto_Inkala_Sudoku",
  },
  {
    work: "Can You Solve the Hardest Ever Sudoku?",
    publisher: "ABC News",
    url: "https://abcnews.go.com/blogs/headlines/2012/06/can-you-solve-the-hardest-ever-sudoku",
  },
  {
    work: "The hardest sudokus (new thread), July 2012",
    publisher: "Sudoku Players’ Forum",
    url: "http://forum.enjoysudoku.com/the-hardest-sudokus-new-thread-t6539-420.html",
  },
];

interface Props {
  locale: LocaleType;
}

export const EverestPage = ({ locale }: Props) => {
  activateLocale(locale);

  const faqEntries = [
    {
      question: <Trans>Is Everest the hardest sudoku in the world?</Trans>,
      answer: (
        <Trans>
          No. Arto Inkala and the newspapers presented it that way in 2012, but the Sudoku Players’
          Forum rates it SE 10.7, while the hardest known puzzles, such as Golden Nugget and Kolk,
          are rated 11.9.
        </Trans>
      ),
    },
    {
      question: <Trans>Can I play Everest in the Suuudokuuu app?</Trans>,
      answer: (
        <Trans>
          Yes. Use the play-in-app button above, or start an{" "}
          <Link href={buildLocalizedPagePath(infinitySudokuPageMetadata)}>Infinity</Link> game,
          which serves Everest among the other record puzzles, reshuffled so it looks new each time.
        </Trans>
      ),
    },
  ];

  return (
    <main>
      <PageHero>
        <FamousPuzzlePageHeader metadata={everestPageMetadata} sources={SOURCES} />
        <FamousPuzzleBoard puzzle={FAMOUS_PUZZLES.EVEREST}>
          <Trans>Arto Inkala’s “Everest” (2012), 21 givens, as published.</Trans>
        </FamousPuzzleBoard>
        <FamousPuzzleFacts puzzle={FAMOUS_PUZZLES.EVEREST} />
        <div className="page-hero__details">
          <p>
            <Trans>
              “Everest” is the 21-clue sudoku Arto Inkala published in 2012 as the world’s hardest,
              the follow-up to his 2006{" "}
              <Link href={buildLocalizedPagePath(aiEscargotPageMetadata)}>AI Escargot</Link>. The
              nickname comes from the solving community. The Sudoku Players’ Forum rates it SE 10.7,
              below the hardest known grids at 11.9. Play the original grid here, print it, or read
              the engine’s step-by-step solution further down.
            </Trans>
          </p>
        </div>
      </PageHero>
      <h2>
        <Trans>Where Everest comes from</Trans>
      </h2>
      <p>
        <Trans>
          Inkala presented the puzzle as harder than AI Escargot, and it was widely reprinted as the
          hardest sudoku ever made. The ratings are more modest: the Sudoku Players’ Forum lists it
          at SE 10.7, just above AI Escargot at 10.5 and well below Golden Nugget at 11.9. The scale
          is the one the{" "}
          <Link href={buildLocalizedPagePath(sudokuDifficultyRatingPageMetadata)}>
            difficulty rating guide
          </Link>{" "}
          explains. At this height different rating programs disagree by several tenths, depending
          on which chain types they model.
        </Trans>
      </p>
      <p>
        <Trans>
          The rating is the published figure the Infinity corpus carries, not a Suuudokuuu
          measurement; see the{" "}
          <Link href={buildLocalizedPagePath(hardestSudokuPuzzlesPageMetadata)}>
            hardest sudoku puzzles
          </Link>{" "}
          page for the other record grids.
        </Trans>
      </p>
      <h2 id="solution">
        <Trans>The Everest solution, step by step</Trans>
      </h2>
      <FamousPuzzleWalkthrough puzzle={FAMOUS_PUZZLES.EVEREST} />
      <FaqPage heading={<Trans>Everest sudoku FAQ</Trans>} entries={faqEntries} />
      <Sources entries={SOURCES} />
    </main>
  );
};
