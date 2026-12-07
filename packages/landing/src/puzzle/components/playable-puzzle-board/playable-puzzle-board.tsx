import { useLingui } from '@lingui/react/macro';

import { DifficultyPlayableBoard } from '../../../difficulty/components/difficulty-playable-board/difficulty-playable-board';
import { buildChatPlayLabels } from '../../../play/utils/build-chat-play-labels.util';
import { PuzzleBoard } from '../puzzle-board/puzzle-board';

import type { DifficultyEnum } from '@suuudokuuu/generator';
import type { SerializedPuzzleInterface } from '@suuudokuuu/puzzle-forge';
import type { ReactNode } from 'react';

interface Props {
    puzzle: Pick<SerializedPuzzleInterface, 'solutionString' | 'sudokuString'>;
    difficulty: DifficultyEnum;
    children: ReactNode;
}

export const PlayablePuzzleBoard = ({ children, difficulty, puzzle: { solutionString, sudokuString } }: Props) => {
    const { i18n, t } = useLingui();
    const boardPuzzle = { solutionString, sudokuString };

    return (
        <DifficultyPlayableBoard
            chatPlayLabels={buildChatPlayLabels(i18n)}
            difficulty={difficulty}
            loadingLabel={t`Loading the board…`}
            playLabel={t`Play this puzzle here`}
            puzzle={boardPuzzle}
        >
            <PuzzleBoard givens={sudokuString}>{children}</PuzzleBoard>
        </DifficultyPlayableBoard>
    );
};
