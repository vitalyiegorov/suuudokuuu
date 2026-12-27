import * as Effect from 'effect/Effect';
import * as Option from 'effect/Option';
import { useEffect, useRef, useState } from 'react';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { OpenAiWidgetState } from '../class/open-ai-widget-state.class.ts';
import { HostRequestError } from '../error/host-request.error.ts';
import { decodePuzzleResult } from '../util/decode-puzzle-result.util.ts';

import type { WidgetPuzzleInterface } from '../interface/widget-puzzle.interface.ts';
import type { App } from '@modelcontextprotocol/ext-apps';
import type { DifficultyEnum } from '@suuudokuuu/generator';

export const usePuzzleLoader = (app: App, toolPuzzle: WidgetPuzzleInterface | null) => {
    const [game, setGame] = useState(() => new OpenAiWidgetState().restoreGame(toolPuzzle));
    const [isPending, setIsPending] = useState(false);
    const [hasLoadFailed, setHasLoadFailed] = useState(false);
    const cancelPuzzleLoadRef = useRef<() => void>(emptyFn);

    useEffect(() => () => cancelPuzzleLoadRef.current(), []);

    const finishLoading = (puzzle: Option.Option<WidgetPuzzleInterface>, focusFirstEditable = false) => {
        setIsPending(false);
        setHasLoadFailed(Option.isNone(puzzle));
        if (Option.isSome(puzzle)) {
            setGame(current => ({
                puzzle: puzzle.value,
                key: (current?.key ?? 0) + 1,
                focusFirstEditable
            }));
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

    return { game, hasLoadFailed, isPending, handleLoadPuzzle };
};
