import { Trans } from "@lingui/react/macro";
import { SE_RATING_CEILING } from "@suuudokuuu/rating";

import { TechniqueSummary } from "../../technique/component/technique-summary.component.tsx";

export const HardestSudokuPuzzlesSummary = () => (
  <TechniqueSummary>
    <ul>
      <li>
        <Trans>
          Hardest means reasoning depth, not clue count — a 23-given puzzle can be far harder than a
          17-given one.
        </Trans>
      </li>
      <li>
        <Trans>
          Depth is quoted as an SE (Sudoku Explainer) rating, a 1.0–12.0 scale set by the hardest
          technique the optimal solve path requires.
        </Trans>
      </li>
      <li>
        <Trans>
          AI Escargot (2006, 23 givens) is commonly cited near SE 10.5, Platinum Blonde near SE
          10.6, Arto Inkala’s 2012 “Everest” near SE 10.7, and Golden Nugget near SE 11.9.
        </Trans>
      </li>
      <li>
        <Trans>
          Bounded patterns alone cannot finish these puzzles, so closing them takes forcing chains
          and nets rather than pattern spotting.
        </Trans>
      </li>
      <li>
        <Trans>
          The SE figures here are values independent raters commonly cite. Suuudokuuu rates every
          puzzle it generates, but its rater caps at {SE_RATING_CEILING} and reports every puzzle on
          this page at that ceiling.
        </Trans>
      </li>
    </ul>
  </TechniqueSummary>
);
