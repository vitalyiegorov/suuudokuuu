import { useAtomRefresh, useAtomValue } from '@effect/atom-react/Hooks';
import * as Effect from 'effect/Effect';
import * as FetchHttpClient from 'effect/http/FetchHttpClient';
import * as HttpClient from 'effect/http/HttpClient';
import * as AsyncResult from 'effect/reactivity/AsyncResult';
import * as Atom from 'effect/reactivity/Atom';
import * as Schema from 'effect/Schema';

import { logErrorCause } from '../../@generic/util/log-error-cause.util.ts';
import { BetaReleaseSchema } from '../schema/beta-release.schema.ts';

import type { BetaReleaseType } from '../type/beta-release.type.ts';

type BetaReleaseStateType =
    | { readonly status: 'loading' }
    | { readonly status: 'ready'; readonly release: BetaReleaseType }
    | { readonly status: 'empty' }
    | { readonly status: 'error' };

const BetaReleaseApiPath = '/api/beta/release';
const BetaProductionOrigin = 'https://www.suuudokuuu.com';
const BetaReleaseApiUrl = process.env.EXPO_OS === 'web' ? BetaReleaseApiPath : `${BetaProductionOrigin}${BetaReleaseApiPath}`;
const HttpOkStatus = 200;
const HttpNotFoundStatus = 404;

const fetchBetaRelease = Effect.gen(function* () {
    const response = yield* HttpClient.get(BetaReleaseApiUrl);

    if (response.status === HttpNotFoundStatus) {
        return { status: 'empty' } as const;
    }

    if (response.status !== HttpOkStatus) {
        return { status: 'error' } as const;
    }

    const body = yield* response.json;
    const release = yield* Schema.decodeUnknownEffect(BetaReleaseSchema)(body, { onExcessProperty: 'error' });

    return { release, status: 'ready' } as const;
}).pipe(
    Effect.tapCause(logErrorCause),
    Effect.orElseSucceed((): BetaReleaseStateType => ({ status: 'error' }))
);

const betaReleaseAtom = Atom.runtime(FetchHttpClient.layer).atom(fetchBetaRelease);

export const useBetaRelease = () => {
    const result = useAtomValue(betaReleaseAtom);
    const retry = useAtomRefresh(betaReleaseAtom);
    const state: BetaReleaseStateType = AsyncResult.isSuccess(result) && !result.waiting ? result.value : { status: 'loading' };

    return { retry, state };
};
