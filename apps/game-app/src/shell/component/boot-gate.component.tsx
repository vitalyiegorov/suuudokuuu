import "../../storage/util/i18n-activate-language.util.ts";
import { useAtomValue } from "@effect/atom-react/Hooks";
import { i18n } from "@lingui/core";
import { I18nProvider } from "@lingui/react";
import * as Effect from "effect/Effect";
import * as Fiber from "effect/Fiber";
import * as AsyncResult from "effect/reactivity/AsyncResult";
import { useDeferredValue, useEffect } from "react";

import { emptyFn } from "@rnw-community/shared";

import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { currentRunAtom } from "../../game/store/current-run-atom.store.ts";
import { settingsAtom } from "../../preference/store/settings-atom.store.ts";
import { SplashScreenError } from "../error/splash-screen.error.ts";
import { hideAppSplashScreen } from "../util/hide-app-splash-screen.util.ts";

import { BootFailure } from "./boot-failure.component.tsx";

import type { ReactNode } from "react";

interface Props {
  readonly children: ReactNode;
}

export const BootGate = ({ children }: Props) => {
  const settingsResult = useAtomValue(settingsAtom);
  const currentRunResult = useAtomValue(currentRunAtom);
  const isReady = useDeferredValue(
    AsyncResult.isSuccess(settingsResult) && AsyncResult.isSuccess(currentRunResult),
  );
  const hasFailed =
    AsyncResult.isFailure(settingsResult) || AsyncResult.isFailure(currentRunResult);

  useEffect(() => {
    if (!isReady && !hasFailed) {
      return emptyFn;
    }

    const fiber = Effect.runFork(
      Effect.tryPromise({
        try: hideAppSplashScreen,
        catch: (cause) => SplashScreenError.make({ cause }),
      }).pipe(Effect.tapCause(logErrorCause), Effect.ignoreCause),
    );

    return () => void Effect.runFork(Fiber.interrupt(fiber));
  }, [isReady, hasFailed]);

  if (hasFailed) {
    return (
      <I18nProvider i18n={i18n}>
        <BootFailure />
      </I18nProvider>
    );
  }

  return isReady ? children : null;
};
