import { DifficultyEnum } from '@suuudokuuu/generator';
import { SettingsService } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';
import * as AtomRegistry from 'effect/reactivity/AtomRegistry';
import { useNavigation, useRouter } from 'expo-router';
import { useEffect } from 'react';

import { appAtomRegistry } from '../../../@generic/constants/app-atom-registry.constant.ts';
import { HomeHrefConstant } from '../../../@generic/constants/home-href.constant.ts';
import { appRuntime } from '../../../@generic/runtime/app.runtime.ts';
import { RelaxedMaxMistakesConstant } from '../../../settings/constant/max-mistakes.constant.ts';
import { settingsAtom } from '../../../settings/query/use-settings.query.ts';
import { StoreIntentEnum } from '../../enum/store-intent.enum.ts';

import type { SettingsType } from '@suuudokuuu/progress';

const IntentPresets: Record<StoreIntentEnum, Pick<SettingsType, 'lastGameDifficulty' | 'lastGameMaxMistakes'>> = {
    [StoreIntentEnum.EXPERT]: { lastGameDifficulty: DifficultyEnum.Nightmare, lastGameMaxMistakes: 3 },
    [StoreIntentEnum.QUIET]: { lastGameDifficulty: DifficultyEnum.Easy, lastGameMaxMistakes: RelaxedMaxMistakesConstant },
    [StoreIntentEnum.TECHNIQUES]: { lastGameDifficulty: DifficultyEnum.Hard, lastGameMaxMistakes: 3 }
};

interface Props {
    readonly intent: StoreIntentEnum;
}

export const StoreIntentScreen = ({ intent }: Props) => {
    const { dismissTo } = useRouter();
    const navigation = useNavigation();

    useEffect(() => {
        const intentVisit = navigation.getState()?.routes.at(-1)?.key;
        const presetFiber = appRuntime.runFork(
            Effect.flatMap(SettingsService, settingsService =>
                settingsService.update({
                    ...IntentPresets[intent],
                    lastGameChallengeMode: false
                })
            ).pipe(
                Effect.andThen(AtomRegistry.getResult(appAtomRegistry, settingsAtom, { suspendOnWaiting: true })),
                Effect.andThen(Effect.sync(() => dismissTo({ pathname: HomeHrefConstant, params: { intent, intentVisit } }))),
                Effect.catchCause(cause => Effect.logError(cause).pipe(Effect.andThen(Effect.sync(() => dismissTo(HomeHrefConstant)))))
            )
        );

        return () => presetFiber.interruptUnsafe();
    }, [intent, dismissTo, navigation]);

    return null;
};
