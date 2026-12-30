import { Trans } from "@lingui/react/macro";
import Link from "next/link";

import { infinitySudokuPageMetadata } from "../../difficulty/metadata/infinity-sudoku-page.metadata.ts";
import { activateLocale } from "../../i18n/util/activate-locale.util.ts";
import { PageHero } from "../../seo/component/page-hero.component.tsx";
import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { Sources } from "../../seo/component/sources.component.tsx";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";
import { cellForcingChainPageMetadata } from "../../technique/metadata/cell-forcing-chain-page.metadata.ts";
import { FamousPuzzleBoard } from "../component/famous-puzzle-board.component.tsx";
import { FamousPuzzleFacts } from "../component/famous-puzzle-facts.component.tsx";
import { FamousPuzzlePageHeader } from "../component/famous-puzzle-page-header.component.tsx";
import { FamousPuzzleWalkthrough } from "../component/famous-puzzle-walkthrough.component.tsx";
import { FAMOUS_PUZZLES } from "../constant/famous-puzzles.constant.ts";
import { kolkPageMetadata } from "../metadata/kolk-page.metadata.ts";
import { goldenNuggetPageMetadata } from "../metadata/golden-nugget-page.metadata.ts";
import { hardestSudokuPuzzlesPageMetadata } from "../metadata/hardest-sudoku-puzzles-page.metadata.ts";

import type { LocaleType } from "../../i18n/type/locale.type.ts";

const SOURCES = [
  {
    work: "Golden Nugget challenge",
    publisher: "Sudoku Players’ Forum",
    url: "http://forum.enjoysudoku.com/golden-nugget-challenge-t35955.html",
  },
  {
    work: "The hardest sudokus (new thread)",
    publisher: "Sudoku Players’ Forum",
    url: "http://forum.enjoysudoku.com/the-hardest-sudokus-new-thread-t6539.html",
  },
];

interface Props {
  locale: LocaleType;
}

export const GoldenNuggetPage = ({ locale }: Props) => {
  activateLocale(locale);

  const faqEntries = [
    {
      question: <Trans>How hard is the Golden Nugget sudoku?</Trans>,
      answer: (
        <Trans>
          It is commonly rated SE 11.9, at the very top of the Sudoku Explainer scale and well above
          AI Escargot at about 10.5.
        </Trans>
      ),
    },
    {
      question: <Trans>Can I play Golden Nugget in the app?</Trans>,
      answer: (
        <Trans>
          Yes. Open it with the play-in-app button above, or play the{" "}
          <Link href={buildLocalizedPagePath(infinitySudokuPageMetadata)}>Infinity tier</Link>,
          which serves it among the other record puzzles.
        </Trans>
      ),
    },
  ];

  return (
    <main>
      <PageHero>
        <FamousPuzzlePageHeader metadata={goldenNuggetPageMetadata} sources={SOURCES} />
        <FamousPuzzleBoard puzzle={FAMOUS_PUZZLES.GOLDEN_NUGGET}>
          <Trans>Golden Nugget, 21 givens, as posted to the Sudoku Players’ Forum.</Trans>
        </FamousPuzzleBoard>
        <FamousPuzzleFacts puzzle={FAMOUS_PUZZLES.GOLDEN_NUGGET} />
        <div className="page-hero__details">
          <p>
            <Trans>
              Golden Nugget is a 21-clue sudoku posted to the Sudoku Players’ Forum as an open
              challenge, built to resist logical solving for as long as possible. It is commonly
              rated at SE 11.9, level with{" "}
              <Link href={buildLocalizedPagePath(kolkPageMetadata)}>Kolk</Link> at the top of the
              scale. Play the original grid here in your browser or in the app, print it, and follow
              the engine’s full solution further down.
            </Trans>
          </p>
        </div>
      </PageHero>
      <h2>
        <Trans>Where Golden Nugget comes from</Trans>
      </h2>
      <p>
        <Trans>
          Golden Nugget was not a newspaper puzzle. It came out of the forum where the people who
          write sudoku rating programs compare their hardest finds, and it was posted there as a
          challenge for solvers to work through. Its reputation comes from that community rather
          than from publicity, which is why it is less famous than AI Escargot and considerably
          harder.
        </Trans>
      </p>
      <p>
        <Trans>
          The SE figure is the published rating the Infinity corpus carries, not a Suuudokuuu
          measurement, and at this height different raters disagree by several tenths. The other
          record grids are on the{" "}
          <Link href={buildLocalizedPagePath(hardestSudokuPuzzlesPageMetadata)}>
            hardest sudoku puzzles
          </Link>{" "}
          page.
        </Trans>
      </p>
      <h2 id="solution">
        <Trans>The Golden Nugget solution, step by step</Trans>
      </h2>
      <FamousPuzzleWalkthrough puzzle={FAMOUS_PUZZLES.GOLDEN_NUGGET} />
      <p>
        <Trans>
          Where the engine has to fill a cell from the solution, its chains have run out of reach.
          That is the honest signature of an SE 11.9 grid: the deductions it needs are longer and
          more nested than a{" "}
          <Link href={buildLocalizedPagePath(cellForcingChainPageMetadata)}>
            cell forcing chain
          </Link>{" "}
          of the kind the engine implements.
        </Trans>
      </p>
      <FaqPage heading={<Trans>Golden Nugget sudoku FAQ</Trans>} entries={faqEntries} />
      <Sources entries={SOURCES} />
    </main>
  );
};
