import { DifficultyEnum } from '@suuudokuuu/generator';
import * as Effect from 'effect/Effect';
import * as Option from 'effect/Option';
import { useEffect, useRef, useState } from 'react';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { OpenAiWidgetState } from '../../classes/openai-widget-state';
import { WidgetStatusEnum } from '../../enums/widget-status.enum';
import { decodePuzzleResult } from '../../utils/decode-puzzle-result.util';
import { DisplayModeButton } from '../display-mode-button/display-mode-button';
import { GameSkeleton } from '../game-skeleton/game-skeleton';
import { SudokuGame } from '../sudoku-game/sudoku-game';
import { WidgetMessage } from '../widget-message/widget-message';

import type { WidgetGameInterface } from '../../interfaces/widget-game.interface';
import type { WidgetPuzzleInterface } from '../../interfaces/widget-puzzle.interface';
import type { App, McpUiHostContext } from '@modelcontextprotocol/ext-apps';

const restoreGame = (toolPuzzle: WidgetPuzzleInterface | null): WidgetGameInterface | null =>
    Option.match(new OpenAiWidgetState().read(), {
        onNone: () => (isDefined(toolPuzzle) ? { puzzle: toolPuzzle, key: 0 } : null),
        onSome: progress => ({
            puzzle: {
                ...progress.puzzle,
                ...(toolPuzzle?.puzzle === progress.puzzle.puzzle && isDefined(toolPuzzle.solution) && { solution: toolPuzzle.solution })
            },
            progress,
            key: 0
        })
    });

const describeNewPuzzle = ({ date, difficulty, puzzle }: WidgetPuzzleInterface): string => {
    const subject = isDefined(date) ? `the ${difficulty} daily Sudoku for ${date} (UTC)` : `a new ${difficulty} Sudoku`;

    return `The player switched the board to ${subject}: ${puzzle}. It replaces every earlier puzzle in this chat, so the current difficulty is ${difficulty}; use this puzzle for hints.`;
};

interface Props {
    readonly app: App;
    readonly status: WidgetStatusEnum;
    readonly hostContext: McpUiHostContext;
    readonly toolPuzzle: WidgetPuzzleInterface | null;
}

export const SudokuWidget = ({ app, hostContext, status, toolPuzzle }: Props) => {
    const [game, setGame] = useState(() => restoreGame(toolPuzzle));
    const [isPending, setIsPending] = useState(false);
    const [hasLoadFailed, setHasLoadFailed] = useState(false);
    const cancelPuzzleLoadRef = useRef<() => void>(emptyFn);
    const canCallTools = isDefined(app.getHostCapabilities()?.serverTools);
    const displayMode = hostContext.displayMode ?? 'inline';
    const canChangeDisplayMode = hostContext.availableDisplayModes?.includes('fullscreen') === true;

    useEffect(() => () => void cancelPuzzleLoadRef.current(), []);

    const finishLoading = (puzzle: Option.Option<WidgetPuzzleInterface>, focusFirstEditable = false) => {
        setIsPending(false);
        setHasLoadFailed(Option.isNone(puzzle));
        if (Option.isSome(puzzle)) {
            setGame(current => ({ puzzle: puzzle.value, key: (current?.key ?? 0) + 1, focusFirstEditable }));
        }
    };

    const loadPuzzle = (name: string, toolArguments: Readonly<Record<string, string>>, focusFirstEditable = false) => {
        cancelPuzzleLoadRef.current();
        setIsPending(true);
        setHasLoadFailed(false);
        cancelPuzzleLoadRef.current = Effect.runCallback(
            Effect.tryPromise(signal => app.callServerTool({ name, arguments: toolArguments }, { signal })).pipe(
                Effect.map(result => decodePuzzleResult(result)),
                Effect.tap(puzzle =>
                    Option.isSome(puzzle)
                        ? Effect.tryPromise(signal =>
                              app.updateModelContext({ content: [{ type: 'text', text: describeNewPuzzle(puzzle.value) }] }, { signal })
                          ).pipe(Effect.ignore)
                        : Effect.void
                ),
                Effect.match({
                    onFailure: () => void finishLoading(Option.none()),
                    onSuccess: puzzle => void finishLoading(puzzle, focusFirstEditable)
                })
            )
        );
    };

    const handleLoadPuzzle = (difficulty?: DifficultyEnum, focusFirstEditable = false) => {
        if (isDefined(difficulty)) {
            loadPuzzle('new_sudoku', { difficulty }, focusFirstEditable);
        } else {
            loadPuzzle('daily_sudoku', {});
        }
    };

    const handleRetry = () => void handleLoadPuzzle(game?.puzzle.difficulty ?? DifficultyEnum.Medium);

    const loadError = hasLoadFailed && (
        <p className="widget-error" role="alert">
            Couldn’t load a new puzzle.
        </p>
    );

    if (!isDefined(game)) {
        if (status === WidgetStatusEnum.INVALID || status === WidgetStatusEnum.DISCONNECTED || hasLoadFailed) {
            const isDisconnected = status === WidgetStatusEnum.DISCONNECTED;
            const title = isDisconnected ? 'Connection lost' : 'Puzzle unavailable';
            const description = isDisconnected ? 'The board lost its connection to the chat.' : 'The board couldn’t load this puzzle.';

            return (
                <WidgetMessage description={description} title={title}>
                    {canCallTools && (
                        <button className="pill-button pill-button--primary" disabled={isPending} onClick={handleRetry} type="button">
                            New puzzle
                        </button>
                    )}
                </WidgetMessage>
            );
        }

        return <GameSkeleton canChangeDisplayMode={canChangeDisplayMode} />;
    }

    return (
        <>
            <SudokuGame
                app={app}
                game={game}
                isPending={isPending}
                key={game.key}
                {...(canCallTools && { onLoadPuzzle: handleLoadPuzzle })}
            >
                {canChangeDisplayMode && <DisplayModeButton app={app} displayMode={displayMode} />}
            </SudokuGame>
            {loadError}
        </>
    );
};
