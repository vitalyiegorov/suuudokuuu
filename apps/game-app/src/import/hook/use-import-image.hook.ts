import { GridRecognitionKindEnum, recognizeGrid } from '@suuudokuuu/grid-vision';
import { repairRecognizedPuzzle } from '@suuudokuuu/puzzle-forge';
import * as Effect from 'effect/Effect';
import { NotificationFeedbackType } from 'expo-haptics';
import { useEffect, useRef } from 'react';

import { isDefined } from '@rnw-community/shared';

import { logErrorCause } from '../../@generic/util/log-error-cause.util.ts';
import { LoaderPaintDelayMillisecondsConstant } from '../../game/constant/loader-paint-delay-milliseconds.constant.ts';
import { useVibration } from '../../preference/hook/use-vibration.hook.ts';
import { appRuntime } from '../../storage/runtime/app.runtime.ts';
import { importScreenOpenImage } from '../util/import-screen-open-image.util.ts';

import type { useImportReview } from './use-import-review.hook.ts';
import type { GridRegionInterface } from '@suuudokuuu/grid-vision';
import type * as Fiber from 'effect/Fiber';

const MaxReadSide = 768;
const UncertainConfidence = 0.9;
const WholeImageRegion = { x: 0, y: 0, width: 1, height: 1 };

const readRegion = (source: Effect.Success<ReturnType<typeof importScreenOpenImage>>, region: GridRegionInterface) => {
    const originX = Math.min(source.width - 1, Math.floor(region.x * source.width));
    const originY = Math.min(source.height - 1, Math.floor(region.y * source.height));
    const width = Math.max(1, Math.min(source.width - originX, Math.ceil(region.width * source.width)));
    const height = Math.max(1, Math.min(source.height - originY, Math.ceil(region.height * source.height)));

    return source.read({ originX, originY, width, height }, Math.min(1, MaxReadSide / Math.max(width, height)));
};

const importScreenReadGrid = Effect.fn('importScreenReadGrid')(
    function* (uri: string) {
        const source = yield* importScreenOpenImage(uri);

        yield* Effect.sleep(LoaderPaintDelayMillisecondsConstant);

        const overview = yield* readRegion(source, WholeImageRegion);
        const located = recognizeGrid(overview, Math.max(source.width, source.height) / Math.max(overview.width, overview.height));
        const closer =
            located.kind === GridRecognitionKindEnum.LOCATED
                ? yield* readRegion(source, located.closerRegion).pipe(
                      Effect.map(recognizeGrid),
                      Effect.orElseSucceed(() => located)
                  )
                : located;
        const recognized =
            located.kind === GridRecognitionKindEnum.LOCATED && closer.kind !== GridRecognitionKindEnum.RECOGNIZED
                ? recognizeGrid(overview)
                : closer;

        return recognized.kind === GridRecognitionKindEnum.RECOGNIZED ? repairRecognizedPuzzle(recognized, UncertainConfidence) : null;
    },
    Effect.scoped,
    Effect.orDie
);

export const useImportImage = (
    update: ReturnType<typeof useImportReview>['update'],
    loadGrid: ReturnType<typeof useImportReview>['loadGrid']
) => {
    const [hapticNotification] = useVibration();
    const imageFiber = useRef<Fiber.Fiber<void> | null>(null);
    const interruptImage = () => {
        if (isDefined(imageFiber.current)) {
            imageFiber.current.interruptUnsafe();
        }
    };
    const readImage = (uri: string) =>
        Effect.sync(() =>
            update({
                isRecognizing: true,
                isGridMissed: false,
                isPasteMissed: false,
                selectedCellIndex: null
            })
        ).pipe(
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
    useEffect(
        () => () => {
            if (isDefined(imageFiber.current)) {
                imageFiber.current.interruptUnsafe();
            }
        },
        []
    );

    return { interruptImage, handleImageSource };
};
