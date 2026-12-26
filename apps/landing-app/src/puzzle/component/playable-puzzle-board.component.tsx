import { useLingui } from '@lingui/react/macro';

import { DifficultyPlayableBoard } from '../../difficulty/component/difficulty-playable-board.component.tsx';

import { PuzzleBoard } from './puzzle-board.component.tsx';

import type { ChatPlayLabelsInterface } from '../../product/interface/chat-play-labels.interface.ts';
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
