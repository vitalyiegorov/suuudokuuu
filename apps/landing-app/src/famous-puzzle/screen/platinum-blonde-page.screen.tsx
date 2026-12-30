import { Trans } from "@lingui/react/macro";
import Link from "next/link";

import { infinitySudokuPageMetadata } from "../../difficulty/metadata/infinity-sudoku-page.metadata.ts";
import { activateLocale } from "../../i18n/util/activate-locale.util.ts";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { Sources } from "../../seo/component/sources.component.tsx";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { FamousPuzzleBoard } from "../component/famous-puzzle-board.component.tsx";
import { FamousPuzzleFacts } from "../component/famous-puzzle-facts.component.tsx";
import { FamousPuzzlePageHeader } from "../component/famous-puzzle-page-header.component.tsx";
import { FamousPuzzleWalkthrough } from "../component/famous-puzzle-walkthrough.component.tsx";
import { FAMOUS_PUZZLES } from "../constant/famous-puzzles.constant.ts";
import { hardestSudokuPuzzlesPageMetadata } from "../metadata/hardest-sudoku-puzzles-page.metadata.ts";
import { platinumBlondePageMetadata } from "../metadata/platinum-blonde-page.metadata.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

const SOURCES = [
  {
    work: "Platinum Blonde",
    publisher: "sci.math",
    url: "https://groups.google.com/g/sci.math/c/HXZfuNub7Cs",
  },
  {
    work: "The Chaos Within Sudoku",
    publisher: "Scientific Reports",
    url: "https://www.nature.com/articles/srep00725",
  },
  {
    work: "Hardest sudoku database, June 2011 (copy on GitHub)",
    publisher: "Sudoku Players’ Forum",
    url: "https://github.com/alexdej/hodoku-py/blob/8ba1922d42409ba524270f35f0480facc3d7091c/tests/testdata/HardestDatabase110626.txt",
  },
];

interface Props {
  locale: LocaleType;
}

export const PlatinumBlondePage = ({ locale }: Props) => {
  activateLocale(locale);

  const faqEntries = [
    {
      question: <Trans>How hard is Platinum Blonde?</Trans>,
      answer: (
        <Trans>
          It is commonly rated around SE 10.6, which puts it among the hardest puzzles ever
          published, between AI Escargot and Everest.
        </Trans>
      ),
    },
    {
      question: <Trans>Can I play Platinum Blonde in the app?</Trans>,
      answer: (
        <Trans>
          Yes. Use the play-in-app button above, or play the{" "}
          <Link href={buildLocalizedPagePath(infinitySudokuPageMetadata)}>Infinity tier</Link>,
          which serves it with the other record puzzles.
        </Trans>
      ),
    },
  ];

  return (
    <main>
      <PageHero>
        <FamousPuzzlePageHeader metadata={platinumBlondePageMetadata} sources={SOURCES} />
        <FamousPuzzleBoard puzzle={FAMOUS_PUZZLES.PLATINUM_BLONDE}>
          <Trans>Platinum Blonde, 21 givens, as published.</Trans>
        </FamousPuzzleBoard>
        <FamousPuzzleFacts puzzle={FAMOUS_PUZZLES.PLATINUM_BLONDE} />
        <div className="page-hero__details">
          <p>
            <Trans>
              Platinum Blonde is a 21-clue sudoku built specifically to push the Sudoku Explainer
              scale, and it is commonly rated around SE 10.6 — above AI Escargot, below Everest and
              Golden Nugget. Its givens run in a band from the top-right corner to the bottom-left,
              so the opening looks deceptively open. Play it here, print it, or read the engine’s
              solution.
            </Trans>
          </p>
        </div>
      </PageHero>
      <h2>
        <Trans>Where Platinum Blonde comes from</Trans>
      </h2>
      <p>
        <Trans>
          Platinum Blonde comes from the era when solvers raced to find grids that defeated every
          named technique. Rather than being designed around a pattern a human would recognise, it
          was found by searching for resistance to logic, and the difficulty only shows once
          ordinary subsets and fish run out and the solve has to fall back on chains and nets that
          span the whole board.
        </Trans>
      </p>
      <p>
        <Trans>
          The SE figure is the published rating the Infinity corpus carries, not a Suuudokuuu
          measurement. The other record grids are on the{" "}
          <Link href={buildLocalizedPagePath(hardestSudokuPuzzlesPageMetadata)}>
            hardest sudoku puzzles
          </Link>{" "}
          page.
        </Trans>
      </p>
      <h2 id="solution">
        <Trans>The Platinum Blonde solution, step by step</Trans>
      </h2>
      <FamousPuzzleWalkthrough puzzle={FAMOUS_PUZZLES.PLATINUM_BLONDE} />
      <FaqPage heading={<Trans>Platinum Blonde sudoku FAQ</Trans>} entries={faqEntries} />
      <Sources entries={SOURCES} />
    </main>
  );
};
