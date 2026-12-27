import * as Effect from 'effect/Effect';
import { useState } from 'react';

import { HostRequestError } from '../error/host-request.error.ts';

import type { App } from '@modelcontextprotocol/ext-apps';

export const useShareMessage = (app: App, text: string) => {
    const [isShared, setIsShared] = useState(false);
    const [isSharing, setIsSharing] = useState(false);
    const [hasShareFailed, setHasShareFailed] = useState(false);

    const handleShare = () => {
        setIsSharing(true);
        setHasShareFailed(false);
        Effect.runFork(
            Effect.tryPromise({
                try: () =>
                    app.sendMessage({
                        role: 'user',
                        content: [
                            {
                                type: 'text',
                                text
                            }
                        ]
                    }),
                catch: cause => HostRequestError.make({ cause })
            }).pipe(
                Effect.match({
                    onFailure: () => true,
                    onSuccess: result => result.isError === true
                }),
                Effect.tap(hasFailed =>
                    Effect.sync(() => {
                        setHasShareFailed(hasFailed);
                        setIsShared(!hasFailed);
                        setIsSharing(false);
                    })
                )
            )
        );
    };

    return { handleShare, hasShareFailed, isShared, isSharing };
};
