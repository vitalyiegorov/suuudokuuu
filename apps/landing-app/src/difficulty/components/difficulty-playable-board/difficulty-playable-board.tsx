'use client';

import { track } from '@vercel/analytics';
import dynamic from 'next/dynamic';
import { useState } from 'react';

import type { ChatPlayLabelsInterface } from '../../../play/interfaces/chat-play-labels.interface.ts';
import type { DifficultyEnum } from '@suuudokuuu/generator';
import type { SerializedPuzzleInterface } from '@suuudokuuu/puzzle-forge';
import type { ReactNode } from 'react';

const DifficultyLiveBoard = dynamic(async () => (await import('../difficulty-live-board/difficulty-live-board.tsx')).DifficultyLiveBoard, {
    ssr: false
});

interface Props {
    difficulty: DifficultyEnum;
    puzzle: Pick<SerializedPuzzleInterface, 'solutionString' | 'sudokuString'>;
    playLabel: string;
    loadingLabel: string;
    children: ReactNode;
    readonly chatPlayLabels?: ChatPlayLabelsInterface | undefined;
}

export const DifficultyPlayableBoard = ({ chatPlayLabels, children, difficulty, loadingLabel, playLabel, puzzle }: Props) => {
    const [isLive, setIsLive] = useState(false);
    const buttonLabel = isLive ? loadingLabel : playLabel;

    const handlePlay = () => {
        track('board_opened', { difficulty });
        setIsLive(true);
    };

    return (
        <div className="difficulty-board">
            {isLive ? (
                <DifficultyLiveBoard
                    chatPlayLabels={chatPlayLabels}
                    difficulty={difficulty}
                    puzzle={puzzle.sudokuString}
                    solution={puzzle.solutionString}
                />
            ) : null}
            <div className="difficulty-board__static">
                {children}
                <button className="hero__cta difficulty-board__play" disabled={isLive} onClick={handlePlay} type="button">
                    {buttonLabel}
                </button>
            </div>
        </div>
    );
};
