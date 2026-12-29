import { forgeSerializablePuzzle } from "@suuudokuuu/puzzle-forge";

import { PlayablePuzzleBoard } from "./playable-puzzle-board.component.tsx";

import type { ChatPlayLabelsInterface } from "../../product/interface/chat-play-labels.interface.ts";
import type { DifficultyEnum } from "@suuudokuuu/generator";

const DIFFICULTY_BOARD_SEED = 1;

interface Props {
  readonly chatPlayLabels?: ChatPlayLabelsInterface;
  difficulty: DifficultyEnum;
}

export const DifficultyBoard = ({ chatPlayLabels, difficulty }: Props) => (
  <PlayablePuzzleBoard
    chatPlayLabels={chatPlayLabels}
    difficulty={difficulty}
    puzzle={forgeSerializablePuzzle(difficulty, DIFFICULTY_BOARD_SEED)}
  />
);
