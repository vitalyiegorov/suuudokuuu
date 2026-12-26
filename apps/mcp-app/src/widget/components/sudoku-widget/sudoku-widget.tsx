import { DifficultyEnum } from '@suuudokuuu/generator';
import * as Effect from 'effect/Effect';
import * as Option from 'effect/Option';
import { useEffect, useRef, useState } from 'react';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { OpenAiWidgetState } from '../../classes/openai-widget-state.ts';
import { WidgetStatusEnum } from '../../enums/widget-status.enum.ts';
import { HostRequestError } from '../../errors/host-request.error.ts';
import { decodePuzzleResult } from '../../utils/decode-puzzle-result.util.ts';
import { DisplayModeButton } from '../display-mode-button/display-mode-button.tsx';
import { GameSkeleton } from '../game-skeleton/game-skeleton.tsx';
import { SudokuGame } from '../sudoku-game/sudoku-game.tsx';
import { WidgetMessage } from '../widget-message/widget-message.tsx';

import type { WidgetPuzzleInterface } from '../../interfaces/widget-puzzle.interface.ts';
import type { App, McpUiHostContext } from '@modelcontextprotocol/ext-apps';

interface Props {
    readonly app: App;
    readonly status: WidgetStatusEnum;
    readonly hostContext: McpUiHostContext;
    readonly toolPuzzle: WidgetPuzzleInterface | null;
}

export const SudokuWidget = ({ app, hostContext, status, toolPuzzle }: Props) => {
    const [game, setGame] = useState(() => new OpenAiWidgetState().restoreGame(toolPuzzle));
    const [isPending, setIsPending] = useState(false);
    const [hasLoadFailed, setHasLoadFailed] = useState(false);
    const cancelPuzzleLoadRef = useRef<() => void>(emptyFn);
    const canCallTools = isDefined(app.getHostCapabilities()?.serverTools);
    const displayMode = hostContext.displayMode ?? 'inline';
    const canChangeDisplayMode = hostContext.availableDisplayModes?.includes('fullscreen') === true;

    useEffect(() => () => cancelPuzzleLoadRef.current(), []);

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
            Effect.tryPromise({
                try: signal => app.callServerTool({ name, arguments: toolArguments }, { signal }),
                catch: cause => HostRequestError.make({ cause })
            }).pipe(
                Effect.map(result => decodePuzzleResult(result)),
                Effect.match({
                    onFailure: () => finishLoading(Option.none()),
                    onSuccess: puzzle => finishLoading(puzzle, focusFirstEditable)
                })
            )
        );
    };

    const handleLoadPuzzle = (difficulty: DifficultyEnum | null, focusFirstEditable = false) => {
        if (isDefined(difficulty)) {
            loadPuzzle('new_sudoku', { difficulty }, focusFirstEditable);
        } else {
            loadPuzzle('daily_sudoku', {}, focusFirstEditable);
        }
    };

    const handleRetry = () => handleLoadPuzzle(game?.puzzle.difficulty ?? DifficultyEnum.Medium);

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
