import { Trans, useLingui } from "@lingui/react/macro";
import { Sudoku } from "@suuudokuuu/generator";
import { ratePuzzle } from "@suuudokuuu/rating";

import { isDefined } from "@rnw-community/shared";

import { INFINITY_CORPUS_PUZZLES } from "../../difficulty/constant/infinity-corpus-puzzles.constant.ts";
import { countClues } from "../../puzzle/util/count-clues.util.ts";

import type { FamousPuzzleInterface } from "../interface/famous-puzzle.interface.ts";

interface Props {
  readonly puzzle: FamousPuzzleInterface;
}

export const FamousPuzzleFacts = ({ puzzle: { givens } }: Props) => {
  const { t } = useLingui();
  const corpusRecord = INFINITY_CORPUS_PUZZLES.find((entry) => entry.puzzle === givens);
  const publishedRatingLabel = isDefined(corpusRecord) ? (
    <>SE {corpusRecord.rating}</>
  ) : (
    <Trans>none we can attribute</Trans>
  );
  const engineRating = ratePuzzle(Sudoku.fromString(givens).toString());
  const { rating } = engineRating;
  const engineRatingLabel = engineRating.isCeiling
    ? t`${rating}+, past every implemented technique`
    : String(rating);

  return (
    <dl className="solver-output">
      <dt className="solver-output__term">
        <Trans>Clues</Trans>
      </dt>
      <dd className="solver-output__description">{countClues(givens)}</dd>
      <dt className="solver-output__term">
        <Trans>Published SE rating</Trans>
      </dt>
      <dd className="solver-output__description">{publishedRatingLabel}</dd>
      <dt className="solver-output__term">
        <Trans>Suuudokuuu rater</Trans>
      </dt>
      <dd className="solver-output__description">{engineRatingLabel}</dd>
      <dt className="solver-output__term">
        <Trans>Solution</Trans>
      </dt>
      <dd className="solver-output__description">
        <a href="#solution">
          <Trans>Step by step</Trans>
        </a>
      </dd>
    </dl>
  );
};
