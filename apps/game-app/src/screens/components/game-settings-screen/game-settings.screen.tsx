import { CurrentRunService, RunPhaseEnum } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';
import { useFocusEffect } from 'expo-router';
import { useCallback } from 'react';

import { emptyFn, isNotEmptyString } from '@rnw-community/shared';

import { PageHead } from '../../../@generic/components/page-head/page-head.tsx';
import { logErrorCause } from '../../../@generic/util/log-error-cause.util.ts';
import { useCurrentRun } from '../../../game/query/use-current-run.query.ts';
import { SettingsPageContent } from '../../../settings/component/settings-page-content/settings-page-content.tsx';
import { appRuntime } from '../../../storage/runtime/app.runtime.ts';

export const GameSettingsScreen = () => {
    const { phase, sudokuString } = useCurrentRun();
    const shouldPause = isNotEmptyString(sudokuString) && phase === RunPhaseEnum.PLAYING;

    useFocusEffect(
        useCallback(() => {
            if (!shouldPause) {
                return emptyFn;
            }

            const pauseFiber = appRuntime.runFork(
                Effect.flatMap(CurrentRunService, currentRunService => currentRunService.pause(false)).pipe(
                    Effect.uninterruptible,
                    Effect.tapCause(logErrorCause)
                )
            );

            return () => pauseFiber.interruptUnsafe();
        }, [shouldPause])
    );

    return (
        <>
            <PageHead isNoIndex />

            <SettingsPageContent />
        </>
    );
};
