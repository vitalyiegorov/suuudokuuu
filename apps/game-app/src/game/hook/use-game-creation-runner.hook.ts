import { useLingui } from '@lingui/react/macro';
import * as Cause from 'effect/Cause';
import * as Effect from 'effect/Effect';
import { usePathname, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { HomeHrefConstant } from '../../@generic/constant/home-href.constant.ts';
import { Alert } from '../../@generic/util/alert.util.ts';
import { PuzzleGenerationService } from '../../puzzle/service/puzzle-generation.service.ts';
import { appRuntime } from '../../storage/runtime/app.runtime.ts';
import { LoaderPaintDelayMillisecondsConstant } from '../constant/loader-paint-delay-milliseconds.constant.ts';
import { runCurrentRunCommand } from '../util/run-current-run-command.util.ts';

import type { AppServicesType } from '../../storage/type/app-services.type.ts';
import type * as Fiber from 'effect/Fiber';

export const useGameCreationRunner = () => {
    const router = useRouter();
    const { t } = useLingui();
    const pathname = usePathname();
    const creationFiberRef = useRef<Fiber.Fiber<void> | null>(null);
    const creationPathnameRef = useRef(pathname);
    const [isCreatingGame, setIsCreatingGame] = useState(false);

    const handleInvalidGameDismiss = () => {
        void runCurrentRunCommand(currentRunService => currentRunService.reset).catch(emptyFn);
        router.replace(HomeHrefConstant);
    };

    const reportInvalidGame = (error: unknown) =>
        Effect.logError('game-creation-failed', error).pipe(
            Effect.andThen(Effect.sync(() => Alert(t`Invalid Sudoku`, '', [{ onPress: handleInvalidGameDismiss, text: t`OK` }])))
        );
    const handleInvalidGame = (error: unknown) => void appRuntime.runFork(reportInvalidGame(error));

    const runGameCreation = <E>(operation: Effect.Effect<void, E, AppServicesType>) => {
        if (isDefined(creationFiberRef.current)) {
            return;
        }

        creationPathnameRef.current = pathname;
        setIsCreatingGame(true);
        creationFiberRef.current = appRuntime.runFork(
            Effect.sleep(LoaderPaintDelayMillisecondsConstant).pipe(
                Effect.andThen(operation),
                Effect.catchCause(cause => (Cause.hasInterruptsOnly(cause) ? Effect.interrupt : reportInvalidGame(cause))),
                Effect.ensuring(
                    Effect.sync(() => {
                        creationFiberRef.current = null;
                        setIsCreatingGame(false);
                    })
                )
            )
        );
    };

    useEffect(() => {
        if (pathname !== creationPathnameRef.current) {
            creationFiberRef.current?.interruptUnsafe();
        }
    }, [pathname]);

    useEffect(() => {
        const warmup = appRuntime.runFork(
            Effect.flatMap(PuzzleGenerationService, service => service.warm).pipe(
                Effect.catch(error => Effect.logWarning('puzzle-runtime-warmup-failed', error))
            )
        );
        const subscription = AppState.addEventListener('change', state => {
            if (state !== 'active') {
                creationFiberRef.current?.interruptUnsafe();
            }
        });

        return () => {
            warmup.interruptUnsafe();
            creationFiberRef.current?.interruptUnsafe();
            subscription.remove();
        };
    }, []);

    return { isCreatingGame, router, runGameCreation, handleInvalidGame };
};
