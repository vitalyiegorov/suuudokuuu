import * as Effect from "effect/Effect";
import * as Haptics from "expo-haptics";
import { ImpactFeedbackStyle, NotificationFeedbackType } from "expo-haptics";

import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { appRuntime } from "../../storage/runtime/app.runtime.ts";
import { HapticsError } from "../error/haptics.error.ts";

import { useSettings } from "./use-settings.hook.ts";

export const useVibration = (): [
  notification: (type: NotificationFeedbackType) => void,
  impact: (style: ImpactFeedbackStyle) => void,
] => {
  const { hasVibration } = useSettings();

  const hapticNotification = (
    type: NotificationFeedbackType = NotificationFeedbackType.Success,
  ) => {
    if (hasVibration) {
      appRuntime.runFork(
        Effect.tryPromise({
          try: () => Haptics.notificationAsync(type),
          catch: (cause) => HapticsError.make({ cause }),
        }).pipe(Effect.catchCause(logErrorCause)),
      );
    }
  };

  const hapticImpact = (style: ImpactFeedbackStyle = ImpactFeedbackStyle.Medium) => {
    if (hasVibration) {
      appRuntime.runFork(
        Effect.tryPromise({
          try: () => Haptics.impactAsync(style),
          catch: (cause) => HapticsError.make({ cause }),
        }).pipe(Effect.catchCause(logErrorCause)),
      );
    }
  };

  return [hapticNotification, hapticImpact] as const;
};
