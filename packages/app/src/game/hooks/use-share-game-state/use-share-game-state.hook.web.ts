import { useLingui } from '@lingui/react/macro';
import { gameStateToString } from '@suuudokuuu/progress';
import * as Effect from 'effect/Effect';
import * as Clipboard from 'expo-clipboard';
import * as Sharing from 'expo-sharing';
import { Share } from 'react-native';

import { Alert } from '../../../@generic/components/alert/alert';
import { appRuntime } from '../../../@generic/runtime/app.runtime';
import { logErrorCause } from '../../../@generic/utils/log-error-cause.util';

import type { SharedPayloadKindEnum } from '@suuudokuuu/encoder';
import type { CurrentRunType } from '@suuudokuuu/progress';

export const useShareGameState = (kind: SharedPayloadKindEnum, gameState: CurrentRunType) => {
    const { t } = useLingui();

    return () => {
        const url = `${window.location.origin}/shared/${gameStateToString(gameState, kind)}`;
        const shareLink = Effect.tryPromise(() => Share.share({ url })).pipe(
            Effect.catchIf(
                error => error.cause instanceof DOMException && error.cause.name === 'AbortError',
                () => Effect.void
            )
        );
        const copyLink = Effect.tryPromise(() => Clipboard.setStringAsync(url)).pipe(
            Effect.andThen(Effect.sync(() => void Alert(t`Link copied`, url)))
        );

        appRuntime.runFork(
            Effect.tryPromise(() => Sharing.isAvailableAsync()).pipe(
                Effect.flatMap(isAvailable => (isAvailable ? shareLink : copyLink)),
                Effect.tapCause(logErrorCause)
            )
        );
    };
};
