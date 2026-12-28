import { Trans, useLingui } from "@lingui/react/macro";
import { DifficultyEnum, Sudoku } from "@suuudokuuu/generator";
import { ratePuzzle } from "@suuudokuuu/rating";

import { isDefined } from "@rnw-community/shared";

import { PlayablePuzzleBoard } from "../../difficulty/component/playable-puzzle-board.component.tsx";
import { INFINITY_CORPUS_PUZZLES } from "../../difficulty/constant/infinity-corpus-puzzles.constant.ts";
import { buildSharedPuzzleUrl } from "../../puzzle/util/build-shared-puzzle-url.util.ts";
import { countClues } from "../../puzzle/util/count-clues.util.ts";

import type { FamousPuzzleInterface } from "../interface/famous-puzzle.interface.ts";
import type { ReactNode } from "react";

interface Props {
  puzzle: FamousPuzzleInterface;
  children: ReactNode;
}

export const FamousPuzzleBoard = ({ children, puzzle }: Props) => {
  const { t } = useLingui();
  const { name } = puzzle;
  const sudoku = Sudoku.fromString(puzzle.givens);
  const sudokuString = sudoku.toString();
  const solutionString = sudoku.FullField.flatMap((row) => row.map((cell) => cell.value)).join("");
  const boardPuzzle = { sudokuString, solutionString };
  const corpusRecord = INFINITY_CORPUS_PUZZLES.find((entry) => entry.puzzle === puzzle.givens);
  const engineRating = ratePuzzle(sudokuString);
  const sharedRating = corpusRecord ?? engineRating;
  const publishedRatingLabel = isDefined(corpusRecord) ? (
    <>SE {corpusRecord.rating}</>
  ) : (
    <Trans>none we can attribute</Trans>
  );
  const { rating } = engineRating;
  const engineRatingLabel = engineRating.isCeiling
    ? t`${rating}+, past every implemented technique`
    : String(rating);
  const sharedPuzzleUrl = buildSharedPuzzleUrl(
    { sudokuString, rating: sharedRating.rating, isRatingCeiling: sharedRating.isCeiling },
    DifficultyEnum.Infinity,
  );

  return (
    <>
      <PlayablePuzzleBoard difficulty={DifficultyEnum.Infinity} puzzle={boardPuzzle}>
        {children}
      </PlayablePuzzleBoard>
      <dl className="solver-output">
        <dt className="solver-output__term">
          <Trans>Clues</Trans>
        </dt>
        <dd className="solver-output__description">{countClues(sudokuString)}</dd>
        <dt className="solver-output__term">
          <Trans>Published SE rating</Trans>
        </dt>
        <dd className="solver-output__description">{publishedRatingLabel}</dd>
        <dt className="solver-output__term">
          <Trans>Suuudokuuu rater</Trans>
        </dt>
        <dd className="solver-output__description">{engineRatingLabel}</dd>
      </dl>
      <p className="famous-puzzle__actions">
        <a className="hero__cta" href={sharedPuzzleUrl}>
          <Trans>Play {name} in the app</Trans>
        </a>
        <a href={`/printable/${puzzle.fileName}.pdf`}>
          <Trans>Print {name} — PDF with the solution</Trans>
        </a>
      </p>
    </>
  );
};
