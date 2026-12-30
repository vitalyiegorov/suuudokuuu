import { Trans } from "@lingui/react/macro";
import Link from "next/link";

import { activateLocale } from "../../i18n/util/activate-locale.util.ts";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { Sources } from "../../seo/component/sources.component.tsx";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { solverPageMetadata } from "../../solver/metadata/solver-page.metadata.ts";
import { FamousPuzzleBoard } from "../component/famous-puzzle-board.component.tsx";
import { FamousPuzzleFacts } from "../component/famous-puzzle-facts.component.tsx";
import { FamousPuzzlePageHeader } from "../component/famous-puzzle-page-header.component.tsx";
import { FamousPuzzleWalkthrough } from "../component/famous-puzzle-walkthrough.component.tsx";
import { FAMOUS_PUZZLES } from "../constant/famous-puzzles.constant.ts";
import { easterMonsterPageMetadata } from "../metadata/easter-monster-page.metadata.ts";
import { hardestSudokuPuzzlesPageMetadata } from "../metadata/hardest-sudoku-puzzles-page.metadata.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

const SOURCES = [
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
];

interface Props {
  locale: LocaleType;
}

export const EasterMonsterPage = ({ locale }: Props) => {
  activateLocale(locale);

  const faqEntries = [
    {
      question: <Trans>Has Easter Monster been solved without a computer?</Trans>,
      answer: (
        <Trans>
          Yes. Bob Hanson and Dave Marans published a complete logical solution in 2008, and it is
          the best-known human solution of any record puzzle.
        </Trans>
      ),
    },
    {
      question: <Trans>What is the SE rating of Easter Monster?</Trans>,
      answer: (
        <Trans>
          Suuudokuuu’s own rater reports it at its ceiling, which means harder than every technique
          the engine implements. This page does not quote an outside figure.
        </Trans>
      ),
    },
  ];

  return (
    <main>
      <PageHero>
        <FamousPuzzlePageHeader metadata={easterMonsterPageMetadata} sources={SOURCES} />
        <FamousPuzzleBoard puzzle={FAMOUS_PUZZLES.EASTER_MONSTER}>
          <Trans>Easter Monster as published by Hanson and Marans (2008), 21 givens.</Trans>
        </FamousPuzzleBoard>
        <FamousPuzzleFacts puzzle={FAMOUS_PUZZLES.EASTER_MONSTER} />
        <div className="page-hero__details">
          <p>
            <Trans>
              Easter Monster is a 21-clue sudoku from the solving community’s lists of the hardest
              known puzzles, famous less for a number than for a result: Bob Hanson and Dave Marans
              published a complete logical solution for it in 2008. Play the grid here, print it, or
              compare their human solution with the engine’s walkthrough further down.
            </Trans>
          </p>
        </div>
      </PageHero>
      <h2>
        <Trans>Where Easter Monster comes from</Trans>
      </h2>
      <p>
        <Trans>
          Its givens form an almost symmetrical pattern, and that symmetry is what made a
          human-sized proof possible at all. SudokuOne calls it perhaps the most difficult sudoku
          ever solved without a computer solver. It is not part of the Suuudokuuu Infinity corpus.
        </Trans>
      </p>
      <p>
        <Trans>
          The other record grids are on the{" "}
          <Link href={buildLocalizedPagePath(hardestSudokuPuzzlesPageMetadata)}>
            hardest sudoku puzzles
          </Link>{" "}
          page.
        </Trans>
      </p>
      <h2 id="solution">
        <Trans>The Easter Monster solution, step by step</Trans>
      </h2>
      <FamousPuzzleWalkthrough puzzle={FAMOUS_PUZZLES.EASTER_MONSTER} />
      <p>
        <Trans>
          The engine’s route is not Hanson and Marans’ route. Theirs is one long, hand-built
          argument that exploits the symmetry; the engine has no notion of symmetry and grinds
          forward one cheapest step at a time. Replay any of its steps in the{" "}
          <Link href={buildLocalizedPagePath(solverPageMetadata)}>step-by-step solver</Link> to see
          it on a live board.
        </Trans>
      </p>
      <FaqPage heading={<Trans>Easter Monster sudoku FAQ</Trans>} entries={faqEntries} />
      <Sources entries={SOURCES} />
    </main>
  );
};
