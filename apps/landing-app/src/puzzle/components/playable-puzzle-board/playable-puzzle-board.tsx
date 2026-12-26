import { useLingui } from '@lingui/react/macro';

import { DifficultyPlayableBoard } from '../../../difficulty/components/difficulty-playable-board/difficulty-playable-board.tsx';
import { PuzzleBoard } from '../puzzle-board/puzzle-board.tsx';

import type { ChatPlayLabelsInterface } from '../../../play/interfaces/chat-play-labels.interface.ts';
import type { DifficultyEnum } from '@suuudokuuu/generator';
import type { SerializedPuzzleInterface } from '@suuudokuuu/puzzle-forge';
import type { ReactNode } from 'react';

interface Props {
    readonly chatPlayLabels?: ChatPlayLabelsInterface | undefined;
    puzzle: Pick<SerializedPuzzleInterface, 'solutionString' | 'sudokuString'>;
    difficulty: DifficultyEnum;
    children: ReactNode;
}

export const PlayablePuzzleBoard = ({ chatPlayLabels, children, difficulty, puzzle: { solutionString, sudokuString } }: Props) => {
    const { t } = useLingui();
    const boardPuzzle = { solutionString, sudokuString };

    return (
        <DifficultyPlayableBoard
            chatPlayLabels={chatPlayLabels}
            difficulty={difficulty}
            loadingLabel={t`Loading the board…`}
            playLabel={t`Play this puzzle here`}
            puzzle={boardPuzzle}
        >
            <PuzzleBoard givens={sudokuString}>{children}</PuzzleBoard>
        </DifficultyPlayableBoard>
    );
};
