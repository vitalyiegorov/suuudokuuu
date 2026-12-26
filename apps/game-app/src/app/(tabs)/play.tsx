import { useLingui } from '@lingui/react/macro';
import { DifficultySchema, SettingsService } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';
import * as Option from 'effect/Option';
import * as Schema from 'effect/Schema';
import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { PageHead } from '../../@generic/components/page-head/page-head.tsx';
import { PageHeader } from '../../@generic/components/page-header/page-header.tsx';
import { PageHorizontalSafeAreaEdges } from '../../@generic/components/page/constant/page-safe-area-edges.constant.ts';
import { Page } from '../../@generic/components/page/page.tsx';
import { logErrorCause } from '../../@generic/util/log-error-cause.util.ts';
import { HomeScreen } from '../../screens/components/home-screen/home.screen.tsx';
import { appRuntime } from '../../storage/runtime/app.runtime.ts';

export default function PlayPage() {
    const { t } = useLingui();
    const params = useLocalSearchParams<{ difficulty?: string | string[] }>();
    const difficulty = Option.getOrUndefined(Schema.decodeUnknownOption(DifficultySchema)(params.difficulty));

    useEffect(() => {
        if (!isDefined(difficulty)) {
            return emptyFn;
        }

        const fiber = appRuntime.runFork(
            Effect.flatMap(SettingsService, settingsService => settingsService.update({ lastGameDifficulty: difficulty })).pipe(
                Effect.tapCause(logErrorCause)
            )
        );

        return () => fiber.interruptUnsafe();
    }, [difficulty]);

    return (
        <Page edges={PageHorizontalSafeAreaEdges}>
            <PageHead isNoIndex title={t`Play Sudoku — Suuudokuuu`} />
            <PageHeader title={t`Play`} />

            <HomeScreen />
        </Page>
    );
}
