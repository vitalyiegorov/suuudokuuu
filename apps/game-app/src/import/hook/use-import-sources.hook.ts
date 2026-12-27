import * as Effect from "effect/Effect";
import * as Clipboard from "expo-clipboard";
import { launchImageLibraryAsync } from "expo-image-picker";
import { useIsFocused } from "expo-router";
import { useEffect, useEffectEvent } from "react";

import { emptyFn } from "@rnw-community/shared";

import { ClipboardError } from "../../@generic/error/clipboard.error.ts";
import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { appRuntime } from "../../storage/runtime/app.runtime.ts";
import { ImagePickError } from "../error/image-pick.error.ts";
import { importScreenScanImage } from "../util/import-screen-scan-image.util.ts";
import { importScreenSubscribeWebInput } from "../util/import-screen-subscribe-web-input.util.ts";
import { importScreenSubscribeWebPaste } from "../util/import-screen-subscribe-web-paste.util.ts";

import { useImportImage } from "./use-import-image.hook.ts";

import type { useImportReview } from "./use-import-review.hook.ts";

export const useImportSources = (review: ReturnType<typeof useImportReview>) => {
  const { input, loadGrid, loadText, moveSelection, reset, update } = review;
  const isFocused = useIsFocused();
  const { interruptImage, handleImageSource } = useImportImage(update, loadGrid);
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
      Effect.tryPromise({
        try: () => Clipboard.getStringAsync(),
        catch: (cause) => ClipboardError.make({ cause }),
      }).pipe(Effect.map(handleLoadText), Effect.catchCause(logErrorCause)),
    );
  const handlePhotos = () =>
    handleImageSource(
      Effect.tryPromise({
        try: () => launchImageLibraryAsync({ mediaTypes: ["images"] }),
        catch: (cause) => ImagePickError.make({ cause }),
      }).pipe(Effect.map((result) => (result.canceled ? null : (result.assets[0]?.uri ?? null)))),
    );
  const handleScan = () => handleImageSource(importScreenScanImage);
  const handleType = () =>
    update({ isTyping: true, isPasteMissed: false, isGridMissed: false, selectedCellIndex: 0 });
  const onMoveSelection = useEffectEvent(moveSelection);
  const onPastedText = useEffectEvent(handleLoadText);
  const onKeyboardInput = useEffectEvent(input);
  const onPastedImage = useEffectEvent((uri: string) => handleImageSource(Effect.succeed(uri)));

  useEffect(
    () => (isFocused ? importScreenSubscribeWebPaste(onPastedText, onPastedImage) : emptyFn),
    [isFocused],
  );
  useEffect(
    () => (isFocused ? importScreenSubscribeWebInput(onMoveSelection, onKeyboardInput) : emptyFn),
    [isFocused],
  );

  return { handlePaste, handlePhotos, handleReset, handleScan, handleType };
};
