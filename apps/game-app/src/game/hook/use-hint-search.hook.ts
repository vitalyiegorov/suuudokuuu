import { findHintStepScript } from '@suuudokuuu/field-core';
import * as Effect from 'effect/Effect';
import { use, useEffect, useRef, useState } from 'react';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { logErrorCause } from '../../@generic/util/log-error-cause.util.ts';
import { appRuntime } from '../../storage/runtime/app.runtime.ts';
import { LoaderPaintDelayMillisecondsConstant } from '../constant/loader-paint-delay-milliseconds.constant.ts';
import { GameContext } from '../context/game.context.tsx';
import { gameStartHintStepScript } from '../util/game-start-hint-step-script.util.ts';

import type * as Fiber from 'effect/Fiber';

export const useHintSearch = () => {
    const { engine } = use(GameContext);
    const searchFiberRef = useRef<Fiber.Fiber<void> | null>(null);
    const [isSearchingHint, setIsSearchingHint] = useState(false);

    const searchHint = (beforeSearch: () => void = emptyFn) => {
        if (isDefined(searchFiberRef.current)) {
            return;
        }

        setIsSearchingHint(true);
        searchFiberRef.current = appRuntime.runFork(
            Effect.sleep(LoaderPaintDelayMillisecondsConstant).pipe(
                Effect.andThen(
                    Effect.sync(() => {
                        beforeSearch();

                        const { eliminatedCandidates, hintEliminationStreak } = engine.getSnapshot();
                        const stepScript = findHintStepScript(engine.Sudoku, eliminatedCandidates, hintEliminationStreak);

                        if (isDefined(stepScript)) {
                            gameStartHintStepScript(engine, stepScript);
                        }
                    })
                ),
                Effect.tapCause(logErrorCause),
                Effect.ensuring(
                    Effect.sync(() => {
                        searchFiberRef.current = null;
                        setIsSearchingHint(false);
                    })
                )
            )
        );
    };

    useEffect(() => () => searchFiberRef.current?.interruptUnsafe(), []);

    return { isSearchingHint, searchHint };
};
