import { forgeSerializablePuzzle } from '@suuudokuuu/puzzle-forge';

import { PlayablePuzzleBoard } from '../../../puzzle/components/playable-puzzle-board/playable-puzzle-board.tsx';

import type { ChatPlayLabelsInterface } from '../../../play/interfaces/chat-play-labels.interface.ts';
import type { DifficultyEnum } from '@suuudokuuu/generator';
import type { ReactNode } from 'react';

const DIFFICULTY_BOARD_SEED = 1;

interface Props {
    readonly chatPlayLabels?: ChatPlayLabelsInterface;
    difficulty: DifficultyEnum;
    children: ReactNode;
}

export const DifficultyBoard = ({ chatPlayLabels, children, difficulty }: Props) => (
    <PlayablePuzzleBoard
        chatPlayLabels={chatPlayLabels}
        difficulty={difficulty}
        puzzle={forgeSerializablePuzzle(difficulty, DIFFICULTY_BOARD_SEED)}
    >
        {children}
    </PlayablePuzzleBoard>
);
