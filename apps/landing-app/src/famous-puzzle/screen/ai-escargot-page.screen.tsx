import { Trans } from "@lingui/react/macro";
import Link from "next/link";

import { infinitySudokuPageMetadata } from "../../difficulty/metadata/infinity-sudoku-page.metadata.ts";
import { activateLocale } from "../../i18n/util/activate-locale.util.ts";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { Sources } from "../../seo/component/sources.component.tsx";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { solverPageMetadata } from "../../solver/metadata/solver-page.metadata.ts";
import { nishioForcingChainPageMetadata } from "../../technique/metadata/nishio-forcing-chain-page.metadata.ts";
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
    work: "AI Escargot",
    publisher: "SudokuWiki",
    url: "https://www.sudokuwiki.org/Escargot",
  },
  {
    work: "SudokuSat: A Tool for Analyzing Difficult Sudoku Puzzles",
    publisher: "Martin Henz and Hoang-Minh Truong",
    url: "https://www.comp.nus.edu.sg/%7Ehenz/publications/pdf/TAAI2009.pdf",
  },
  {
    work: "The hardest sudokus",
    publisher: "Sudoku Players’ Forum",
    url: "http://forum.enjoysudoku.com/the-hardest-sudokus-t4212.html",
  },
];

interface Props {
  locale: LocaleType;
}

export const AiEscargotPage = ({ locale }: Props) => {
  activateLocale(locale);

  const faqEntries = [
    {
      question: <Trans>Can I play AI Escargot online?</Trans>,
      answer: (
        <Trans>
          Yes. Press Play AI Escargot here on the board above to solve it in the browser, or open it
          in the free Suuudokuuu app, which also serves it in the{" "}
          <Link href={buildLocalizedPagePath(infinitySudokuPageMetadata)}>Infinity tier</Link>.
        </Trans>
      ),
    },
    {
      question: <Trans>Is AI Escargot the hardest sudoku in the world?</Trans>,
      answer: (
        <Trans>
          It was presented as the hardest in 2006. Independent raters now place several later
          puzzles higher on the SE scale, including Everest, Golden Nugget and Platinum Blonde.
        </Trans>
      ),
    },
    {
      question: <Trans>Does AI Escargot have a unique solution?</Trans>,
      answer: (
        <Trans>
          Yes. Suuudokuuu checks it with two independent solvers, and both find exactly one
          completed grid.
        </Trans>
      ),
    },
  ];

  return (
    <main>
      <PageHero>
        <FamousPuzzlePageHeader metadata={aiEscargotPageMetadata} sources={SOURCES} />
        <FamousPuzzleBoard puzzle={FAMOUS_PUZZLES.AI_ESCARGOT}>
          <Trans>AI Escargot by Arto Inkala (2006), 23 givens, as published.</Trans>
        </FamousPuzzleBoard>
        <FamousPuzzleFacts puzzle={FAMOUS_PUZZLES.AI_ESCARGOT} />
        <div className="page-hero__details">
          <p>
            <Trans>
              AI Escargot is a 23-clue sudoku that Finnish mathematician Arto Inkala published in
              2006 and presented as the most difficult sudoku in the world. It is the puzzle most
              people find first when they search for the hardest sudoku ever made, and you can play
              it right here: the board is the original grid, playable in your browser, printable,
              and solved step by step further down the page.
            </Trans>
          </p>
        </div>
      </PageHero>
      <h2>
        <Trans>Where AI Escargot comes from</Trans>
      </h2>
      <p>
        <Trans>
          The name pairs Inkala’s initials, AI, with escargot, the French word for snail. Inkala
          presented the grid as the hardest sudoku he knew of, the press repeated the claim in late
          2006, and it became the reference “hardest sudoku” that solvers have studied more than
          almost any other grid.
        </Trans>
      </p>
      <p>
        <Trans>
          It has since been overtaken. Rating tools in the Sudoku Explainer tradition put AI
          Escargot around SE 10.5, while Inkala’s own 2012{" "}
          <Link href={buildLocalizedPagePath(everestPageMetadata)}>Everest</Link> is rated 10.7 and
          the hardest known puzzles reach 11.9. It remains the classic first attempt for anyone who
          wants to feel what a record puzzle is like.
        </Trans>
      </p>
      <p>
        <Trans>
          The rating is the published figure the Infinity corpus carries, not a Suuudokuuu
          measurement; the full background on every record grid is on the{" "}
          <Link href={buildLocalizedPagePath(hardestSudokuPuzzlesPageMetadata)}>
            hardest sudoku puzzles
          </Link>{" "}
          page.
        </Trans>
      </p>
      <h2 id="solution">
        <Trans>The AI Escargot solution, step by step</Trans>
      </h2>
      <FamousPuzzleWalkthrough puzzle={FAMOUS_PUZZLES.AI_ESCARGOT} />
      <p>
        <Trans>
          The forcing chains are the heart of it. A{" "}
          <Link href={buildLocalizedPagePath(nishioForcingChainPageMetadata)}>
            Nishio forcing chain
          </Link>{" "}
          supposes one candidate is true and follows the singles it forces until a cell runs out of
          candidates, which proves the supposition false. To check any single step yourself, paste
          the grid into the{" "}
          <Link href={buildLocalizedPagePath(solverPageMetadata)}>step-by-step solver</Link> and
          replay it on a live board.
        </Trans>
      </p>
      <FaqPage heading={<Trans>AI Escargot FAQ</Trans>} entries={faqEntries} />
      <Sources entries={SOURCES} />
    </main>
  );
};
