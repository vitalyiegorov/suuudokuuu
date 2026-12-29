import { useLingui } from "@lingui/react/macro";

import { isDefined } from "@rnw-community/shared";

import { PuzzleBoardTable } from "../../puzzle/component/puzzle-board-table.component.tsx";

import { DifficultyPlayableBoard } from "./difficulty-playable-board.component.tsx";

import type { ChatPlayLabelsInterface } from "../../product/interface/chat-play-labels.interface.ts";
import type { DifficultyEnum } from "@suuudokuuu/generator";
import type { SerializedPuzzleInterface } from "@suuudokuuu/puzzle-forge";
import type { ReactNode } from "react";

interface Props {
  readonly chatPlayLabels?: ChatPlayLabelsInterface | undefined;
  puzzle: Pick<SerializedPuzzleInterface, "solutionString" | "sudokuString">;
  difficulty: DifficultyEnum;
  readonly children?: ReactNode;
  readonly focusCellIndex?: number;
  readonly playLabel?: string;
}

export const PlayablePuzzleBoard = ({
  chatPlayLabels,
  children,
  difficulty,
  focusCellIndex,
  playLabel,
  puzzle: { solutionString, sudokuString },
}: Props) => {
  const { t } = useLingui();
  const boardPuzzle = { difficulty, solutionString, sudokuString };

  return (
    <figure className="difficulty-board">
      <DifficultyPlayableBoard
        chatPlayLabels={chatPlayLabels}
        focusCellIndex={focusCellIndex}
        loadingLabel={t`Loading the board…`}
        playLabel={playLabel ?? t`Play this puzzle here`}
        puzzle={boardPuzzle}
      >
        <PuzzleBoardTable
          focusCellIndex={focusCellIndex}
          givens={sudokuString}
          label={t`Sudoku puzzle`}
        />
      </DifficultyPlayableBoard>
      {isDefined(children) ? (
        <figcaption className="difficulty-board__caption">{children}</figcaption>
      ) : null}
    </figure>
  );
};
