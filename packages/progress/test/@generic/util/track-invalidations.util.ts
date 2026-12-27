import * as Effect from 'effect/Effect';
import * as Reactivity from 'effect/reactivity/Reactivity';

import { ReactivityKeyEnum } from '../../../src/@generic/enum/reactivity-key.enum.ts';

export const trackInvalidations = <Seen>(onInvalidate: (key: ReactivityKeyEnum) => Seen) =>
    Effect.gen(function* () {
        const reactivity = yield* Reactivity.Reactivity;
        const seen: Seen[] = [];

        for (const key of Object.values(ReactivityKeyEnum)) {
            yield* Effect.acquireRelease(
                Effect.sync(() =>
                    reactivity.registerUnsafe([key], () => {
                        seen.push(onInvalidate(key));
                    })
                ),
                unregister => Effect.sync(unregister)
            );
        }

        return seen;
    });
