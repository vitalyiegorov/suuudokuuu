import { useEffect, useRef, useState } from 'react';

import { OpenAiWidgetState } from '../class/open-ai-widget-state.class.ts';

import { useElapsedSeconds } from './use-elapsed-seconds.hook.ts';

import type { WidgetGameInterface } from '../interface/widget-game.interface.ts';
import type { FieldSnapshotInterface } from '@suuudokuuu/field-core';

const ELAPSED_SAVE_INTERVAL_SECONDS = 15;

export const useGameProgress = ({ progress, puzzle }: WidgetGameInterface, snapshot: FieldSnapshotInterface): number => {
    const elapsedSeconds = useElapsedSeconds(progress?.elapsedSeconds ?? 0, !snapshot.isWon);
    const [widgetState] = useState(() => new OpenAiWidgetState());
    const elapsedSecondsRef = useRef(elapsedSeconds);
    const { candidates, eliminatedCandidates, mistakes, sudokuString } = snapshot;
    const elapsedSaveInterval = Math.floor(elapsedSeconds / ELAPSED_SAVE_INTERVAL_SECONDS);

    useEffect(() => {
        elapsedSecondsRef.current = elapsedSeconds;
    }, [elapsedSeconds]);

    useEffect(() => {
        const { solution: _solution, ...publicPuzzle } = puzzle;
        const save = () => {
            widgetState.write({
                puzzle: publicPuzzle,
                progress: sudokuString,
                candidates,
                eliminatedCandidates,
                mistakes,
                elapsedSeconds: elapsedSecondsRef.current
            });
        };
        const saveWhenHidden = () => {
            if (document.visibilityState === 'hidden') {
                save();
            }
        };

        save();
        document.addEventListener('visibilitychange', saveWhenHidden);
        window.addEventListener('pagehide', save);

        return () => {
            document.removeEventListener('visibilitychange', saveWhenHidden);
            window.removeEventListener('pagehide', save);
        };
    }, [widgetState, puzzle, sudokuString, candidates, eliminatedCandidates, mistakes, elapsedSaveInterval]);

    return elapsedSeconds;
};
