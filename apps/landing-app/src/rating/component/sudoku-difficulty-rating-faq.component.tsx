import { Trans } from "@lingui/react/macro";
import { DifficultyEnum } from "@suuudokuuu/generator";
import {
  HELL_CORPUS_MAXIMUM_GIVEN_COUNT,
  HELL_CORPUS_MINIMUM_GIVEN_COUNT,
} from "@suuudokuuu/hell-corpus";
import { SE_RATING_CEILING } from "@suuudokuuu/rating";

import { FaqPage } from "../../seo/component/faq-page.component.tsx";
import { formatSeRatingRange } from "../util/format-se-rating-range.util.ts";
import { getTierTechniqueReport } from "../util/get-tier-technique-report.util.ts";

export const SudokuDifficultyRatingFaq = () => {
  const { clueCount: mediumClueCount } = getTierTechniqueReport(DifficultyEnum.Medium);
  const { clueCount: hardClueCount } = getTierTechniqueReport(DifficultyEnum.Hard);
  const { clueCount: nightmareClueCount } = getTierTechniqueReport(DifficultyEnum.Nightmare);
  const mediumRatingRange = formatSeRatingRange(getTierTechniqueReport(DifficultyEnum.Medium));
  const hardRatingRange = formatSeRatingRange(getTierTechniqueReport(DifficultyEnum.Hard));

  const faqEntries = [
    {
      question: <Trans>What is an SE rating in sudoku?</Trans>,
      answer: (
        <Trans>
          A difficulty score on the Sudoku Explainer scale, roughly 1.0 to 12.0, that rates a puzzle
          by the hardest named technique its cheapest logical solve path requires. Hidden singles
          sit at 1.5, an X-Wing at 3.2, a swordfish at 3.8, and forcing chains from 7.0 upward.
        </Trans>
      ),
    },
    {
      question: <Trans>Does Suuudokuuu give every puzzle an SE rating?</Trans>,
      answer: (
        <Trans>
          Yes. Every board is rated by our source-available rating package as it is created. The
          package prices the published SE technique table and caps out at {SE_RATING_CEILING}:
          anything harder is reported as {SE_RATING_CEILING} with a ceiling flag rather than an
          invented figure.
        </Trans>
      ),
    },
    {
      question: <Trans>Is a sudoku with fewer clues always harder?</Trans>,
      answer: (
        <Trans>
          No. In our sample, {mediumClueCount}-clue Medium boards measure SE {mediumRatingRange} and{" "}
          {hardClueCount}-clue Hard boards measure SE {hardRatingRange} — one clue apart, a whole
          technique band apart. Our Hell boards carry anywhere from{" "}
          {HELL_CORPUS_MINIMUM_GIVEN_COUNT} to {HELL_CORPUS_MAXIMUM_GIVEN_COUNT} clues, some of them
          more than {nightmareClueCount}-clue Nightmare, yet every one needs a forcing chain that
          Nightmare never asks for.
        </Trans>
      ),
    },
    {
      question: <Trans>How hard is an expert sudoku on the SE scale?</Trans>,
      answer: (
        <Trans>
          Most puzzles sold as expert need fish and wing patterns, which sit in the 3 to 4 range,
          well below the forcing-chain territory above 7.0 where record puzzles like AI Escargot and
          Everest live. Expert is a marketing label, not a rating band.
        </Trans>
      ),
    },
  ];

  return <FaqPage heading={<Trans>Sudoku difficulty rating FAQ</Trans>} entries={faqEntries} />;
};
