import * as Effect from 'effect/Effect';
import * as Fiber from 'effect/Fiber';
import { useEffect, useRef, useState } from 'react';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { OpenAiWidgetState } from '../classes/openai-widget-state';

import type { WidgetPuzzleInterface } from '../interfaces/widget-puzzle.interface';
import type { App } from '@modelcontextprotocol/ext-apps';
import type { FieldSnapshotInterface } from '@suuudokuuu/field-core';

const MODEL_CONTEXT_DELAY = '1200 millis';

const describeProgress = (puzzle: WidgetPuzzleInterface, snapshot: Pick<FieldSnapshotInterface, 'isWon' | 'mistakes' | 'sudokuString'>) => {
    const blankCount = Array.from(snapshot.sudokuString).filter(value => value === '.').length;
    const state = snapshot.isWon
        ? 'The player solved it. If you reply, say “Nice solve.”'
        : `${blankCount} cells are still empty. Pass this progress to next_hint when the player asks for a hint.`;

    return `Live Suuudokuuu board for puzzle ${puzzle.puzzle}. Current progress (dots are empty cells): ${snapshot.sudokuString}. ${state} Mistakes: ${snapshot.mistakes}. Do not redraw the board.`;
};

export const useGameSync = (app: App, puzzle: WidgetPuzzleInterface, snapshot: FieldSnapshotInterface, elapsedSeconds: number) => {
    const [widgetState] = useState(() => new OpenAiWidgetState());
    const elapsedSecondsRef = useRef(elapsedSeconds);
    const { candidates, isWon, mistakes, sudokuString } = snapshot;
    const canUpdateModelContext = isDefined(app.getHostCapabilities()?.updateModelContext);
    const hasProgress = sudokuString !== puzzle.puzzle || mistakes > 0;

    useEffect(() => {
        elapsedSecondsRef.current = elapsedSeconds;
    }, [elapsedSeconds]);

    useEffect(() => {
        const { solution: _solution, ...publicPuzzle } = puzzle;

        widgetState.write({
            puzzle: publicPuzzle,
            progress: sudokuString,
            candidates,
            mistakes,
            elapsedSeconds: elapsedSecondsRef.current
        });
    }, [widgetState, puzzle, sudokuString, candidates, mistakes, isWon]);

    useEffect(() => {
        if (!canUpdateModelContext || !hasProgress) {
            return emptyFn;
        }

        const text = describeProgress(puzzle, { isWon, mistakes, sudokuString });
        const fiber = Effect.runFork(
            Effect.tryPromise(() =>
                app.updateModelContext({
                    content: [{ type: 'text', text }],
                    structuredContent: {
                        difficulty: puzzle.difficulty,
                        ...(isDefined(puzzle.date) && { date: puzzle.date }),
                        puzzle: puzzle.puzzle,
                        progress: sudokuString,
                        mistakes,
                        isSolved: isWon
                    }
                })
            ).pipe(Effect.delay(MODEL_CONTEXT_DELAY), Effect.ignore)
        );

        return () => void Effect.runFork(Fiber.interrupt(fiber));
    }, [app, canUpdateModelContext, hasProgress, puzzle, sudokuString, mistakes, isWon]);
};
