import * as Effect from 'effect/Effect';
import * as Clipboard from 'expo-clipboard';
import { NotificationFeedbackType } from 'expo-haptics';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { useIsFocused } from 'expo-router';
import { useEffect, useEffectEvent, useRef } from 'react';

import { emptyFn, isDefined } from '@rnw-community/shared';

import { logErrorCause } from '../../@generic/util/log-error-cause.util.ts';
import { useVibration } from '../../preference/hook/use-vibration.hook.ts';
import { appRuntime } from '../../storage/runtime/app.runtime.ts';
import { importScreenReadGrid } from '../util/import-screen-read-grid.util.ts';
import { importScreenScanImage } from '../util/import-screen-scan-image.util.ts';
import { importScreenSubscribeWebInput } from '../util/import-screen-subscribe-web-input.util.ts';
import { importScreenSubscribeWebPaste } from '../util/import-screen-subscribe-web-paste.util.ts';

import type { useImportReview } from './use-import-review.hook.ts';
import type * as Fiber from 'effect/Fiber';

export const useImportSources = (review: ReturnType<typeof useImportReview>) => {
    const { input, loadGrid, loadText, moveSelection, reset, update } = review;
    const isFocused = useIsFocused();
    const [hapticNotification] = useVibration();
    const imageFiber = useRef<Fiber.Fiber<void> | null>(null);
    const interruptImage = () => {
        if (isDefined(imageFiber.current)) {
            imageFiber.current.interruptUnsafe();
        }
    };
    const handleReset = () => {
        interruptImage();
        reset();
    };
    const handleLoadText = (text: string) => {
        interruptImage();
        loadText(text);
    };
    const handlePaste = () =>
        void appRuntime.runFork(
            Effect.promise(() => Clipboard.getStringAsync()).pipe(Effect.map(handleLoadText), Effect.catchCause(logErrorCause))
        );
    const readImage = (uri: string) =>
        Effect.sync(() => update({ isRecognizing: true, isGridMissed: false, isPasteMissed: false, selectedCellIndex: null })).pipe(
            Effect.andThen(importScreenReadGrid(uri)),
            Effect.tap(scan =>
                Effect.sync(() => {
                    if (isDefined(scan)) {
                        loadGrid(scan);
                        hapticNotification(NotificationFeedbackType.Success);
                    } else {
                        update({ isRecognizing: false, isGridMissed: true });
                        hapticNotification(NotificationFeedbackType.Warning);
                    }
                })
            ),
            Effect.asVoid
        );
    const handleImageSource = (source: Effect.Effect<string | null>) => {
        interruptImage();
        imageFiber.current = appRuntime.runFork(
            source.pipe(
                Effect.flatMap(uri => (isDefined(uri) ? readImage(uri) : Effect.void)),
                Effect.catchCause(cause =>
                    Effect.sync(() => update({ isRecognizing: false, isGridMissed: true })).pipe(Effect.andThen(logErrorCause(cause)))
                )
            )
        );
    };
    const handlePhotos = () =>
        handleImageSource(
            Effect.promise(() => launchImageLibraryAsync({ mediaTypes: ['images'] })).pipe(
                Effect.map(result => (result.canceled ? null : (result.assets[0]?.uri ?? null)))
            )
        );
    const handleScan = () => handleImageSource(importScreenScanImage);
    const handleType = () => update({ isTyping: true, isPasteMissed: false, isGridMissed: false, selectedCellIndex: 0 });
    const onMoveSelection = useEffectEvent(moveSelection);
    const onPastedText = useEffectEvent(handleLoadText);
    const onKeyboardInput = useEffectEvent(input);
    const onPastedImage = useEffectEvent((uri: string) => handleImageSource(Effect.succeed(uri)));

    useEffect(
        () => () => {
            if (isDefined(imageFiber.current)) {
                imageFiber.current.interruptUnsafe();
            }
        },
        []
    );

    useEffect(() => (isFocused ? importScreenSubscribeWebPaste(onPastedText, onPastedImage) : emptyFn), [isFocused]);
    useEffect(() => (isFocused ? importScreenSubscribeWebInput(onMoveSelection, onKeyboardInput) : emptyFn), [isFocused]);

    return { handlePaste, handlePhotos, handleReset, handleScan, handleType };
};
