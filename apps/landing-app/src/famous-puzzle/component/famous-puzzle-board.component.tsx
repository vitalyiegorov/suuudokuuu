import { Trans, useLingui } from "@lingui/react/macro";
import { DifficultyEnum, Sudoku } from "@suuudokuuu/generator";
import { ratePuzzle } from "@suuudokuuu/rating";

import { PlayablePuzzleBoard } from "../../difficulty/component/playable-puzzle-board.component.tsx";
import { INFINITY_CORPUS_PUZZLES } from "../../difficulty/constant/infinity-corpus-puzzles.constant.ts";
import { buildSharedPuzzleUrl } from "../../puzzle/util/build-shared-puzzle-url.util.ts";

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
  const sharedRating = corpusRecord ?? ratePuzzle(sudokuString);
  const sharedPuzzleUrl = buildSharedPuzzleUrl(
    { sudokuString, rating: sharedRating.rating, isRatingCeiling: sharedRating.isCeiling },
    DifficultyEnum.Infinity,
  );

  return (
    <div className="famous-puzzle">
      <PlayablePuzzleBoard
        difficulty={DifficultyEnum.Infinity}
        playLabel={t`Play ${name} here`}
        puzzle={boardPuzzle}
      >
        {children}
      </PlayablePuzzleBoard>
      <p className="famous-puzzle__actions">
        <a href={sharedPuzzleUrl}>
          <Trans>Play {name} in the app</Trans>
        </a>
        <a href={`/printable/${puzzle.fileName}.pdf`}>
          <Trans>Print {name} — PDF with the solution</Trans>
        </a>
      </p>
    </div>
  );
};
