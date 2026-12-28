import { Trans } from "@lingui/react/macro";
import Link from "next/link";

import { hellSudokuPageMetadata } from "../../difficulty/metadata/hell-sudoku-page.metadata.ts";
import { infinitySudokuPageMetadata } from "../../difficulty/metadata/infinity-sudoku-page.metadata.ts";
import { seventeenClueSudokuPageMetadata } from "../../rating/metadata/seventeen-clue-sudoku-page.metadata.ts";
import { sudokuDifficultyRatingPageMetadata } from "../../rating/metadata/sudoku-difficulty-rating-page.metadata.ts";
import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { buildLocalizedPagePath } from "../../seo/util/build-localized-page-path.util.ts";

export const HardestSudokuPuzzlesFaq = () => {
  const faqEntries = [
    {
      question: <Trans>What is the hardest sudoku puzzle ever?</Trans>,
      answer: (
        <Trans>
          There is no single agreed answer, because different SE raters score forcing chains
          differently. AI Escargot (2006) was the first puzzle widely publicized as the hardest;
          independent raters now place Arto Inkala’s 2012 puzzle, nicknamed “Everest,” and
          computer-generated puzzles like Platinum Blonde and Golden Nugget higher on the SE scale.
        </Trans>
      ),
    },
    {
      question: <Trans>What is a Sudoku Explainer (SE) rating?</Trans>,
      answer: (
        <Trans>
          A 1.0–12.0 difficulty score that rates a puzzle by the hardest named technique its optimal
          solve path requires. Simple singles sit near 1.5; fish and wing patterns sit in the 3–4
          range; forcing chains and nets push a puzzle past SE 8. The{" "}
          <Link href={buildLocalizedPagePath(sudokuDifficultyRatingPageMetadata)}>
            SE rating guide
          </Link>{" "}
          walks the full ladder with generated data.
        </Trans>
      ),
    },
    {
      question: <Trans>Are 17-clue sudokus the hardest?</Trans>,
      answer: (
        <Trans>
          No. Clue count and logical difficulty are independent facts about a puzzle. Most 17-clue
          puzzles solve with ordinary techniques; AI Escargot has 23 givens and is far harder than
          the typical 17-clue grid. Read the{" "}
          <Link href={buildLocalizedPagePath(seventeenClueSudokuPageMetadata)}>
            17-clue sudoku guide
          </Link>{" "}
          for the full explanation.
        </Trans>
      ),
    },
    {
      question: <Trans>Can I play the hardest sudoku puzzles on Suuudokuuu?</Trans>,
      answer: (
        <Trans>
          Yes. The{" "}
          <Link href={buildLocalizedPagePath(infinitySudokuPageMetadata)}>Infinity tier</Link>{" "}
          serves Everest, Platinum Blonde, AI Escargot and other record puzzles for free. One step
          below it, <Link href={buildLocalizedPagePath(hellSudokuPageMetadata)}>Hell tier</Link>{" "}
          serves verified puzzles that each need a forcing chain after chains, coloring and AIC run
          out.
        </Trans>
      ),
    },
  ];

  return <FaqPage heading={<Trans>Hardest Sudoku FAQ</Trans>} entries={faqEntries} />;
};
