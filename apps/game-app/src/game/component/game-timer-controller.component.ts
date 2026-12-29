import { CurrentRunService } from "@suuudokuuu/progress";
import * as Duration from "effect/Duration";
import * as Effect from "effect/Effect";
import * as Queue from "effect/Queue";
import * as Schedule from "effect/Schedule";
import { useFocusEffect, useRouter } from "expo-router";
import { use, useCallback } from "react";
import { AppState, Platform } from "react-native";

import { isDefined } from "@rnw-community/shared";

import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { appRuntime } from "../../storage/runtime/app.runtime.ts";
import { GameContext } from "../context/game.context.ts";
import { awaitCurrentRunRefresh } from "../util/await-current-run-refresh.util.ts";

const briefAwayMilliseconds = 500;

const gameTimerFocusEffect = (openPauseScreen: () => void) =>
  Effect.gen(function* () {
    const currentRunService = yield* CurrentRunService;
    const appStates = yield* Queue.unbounded<string>();

    const { isActiveAtFocus } = yield* Effect.acquireRelease(
      Effect.sync(() => {
        const subscription = AppState.addEventListener(
          "change",
          (appState) => void Queue.offerUnsafe(appStates, appState),
        );
        const initialAppState = AppState.currentState;
        const isActive = !isDefined(initialAppState) || initialAppState === "active";

        if (!isActive) {
          Queue.offerUnsafe(appStates, initialAppState);
        }

        return { isActiveAtFocus: isActive, subscription };
      }),
      ({ subscription }) => Effect.sync(() => subscription.remove()),
    );

    const { isChallengeRun, shouldRunTimer } = yield* Effect.uninterruptible(
      currentRunService.focus(isActiveAtFocus),
    );

    if (!shouldRunTimer) {
      return;
    }

    yield* Effect.addFinalizer(() => currentRunService.stopClock);

    const tickForever = Effect.repeat(currentRunService.tick, Schedule.spaced(Duration.seconds(1)));
    const nextAppState = Queue.take(appStates);

    const runChallengeTimer = (isTicking: boolean): Effect.Effect<void> =>
      Effect.gen(function* () {
        const appState = isTicking
          ? yield* Effect.raceFirst(tickForever, nextAppState)
          : yield* nextAppState;

        if (appState === "active") {
          yield* Effect.uninterruptible(currentRunService.returnToRun);
        }

        if (appState === "background") {
          yield* Effect.uninterruptible(currentRunService.leaveRun);
        }

        yield* runChallengeTimer(appState === "active");
      });

    const nextActive = Effect.repeat(nextAppState, { until: (appState) => appState === "active" });

    const pauseOnBackground = Effect.raceFirst(
      tickForever,
      Effect.repeat(nextAppState, { until: (appState) => appState !== "active" }),
    ).pipe(
      Effect.andThen(
        Platform.OS === "android"
          ? Effect.uninterruptible(currentRunService.pause(false)).pipe(
              Effect.andThen(nextActive),
              Effect.andThen(
                Effect.uninterruptible(currentRunService.returnFromAway(briefAwayMilliseconds)),
              ),
            )
          : Effect.uninterruptible(currentRunService.pause()).pipe(
              Effect.andThen(Effect.ignore(awaitCurrentRunRefresh)),
              Effect.andThen(Effect.sync(openPauseScreen)),
              Effect.as(false),
            ),
      ),
      Effect.repeat({ while: (isBriefAway) => isBriefAway }),
    );

    const runOrdinaryTimer = isActiveAtFocus
      ? pauseOnBackground
      : nextActive.pipe(
          Effect.andThen(Effect.uninterruptible(currentRunService.focus(true))),
          Effect.flatMap((run) => (run.shouldRunTimer ? pauseOnBackground : Effect.void)),
        );

    yield* isChallengeRun ? runChallengeTimer(true) : runOrdinaryTimer;
  }).pipe(Effect.scoped);

export const GameTimerController = () => {
  const { replace } = useRouter();
  const { engine } = use(GameContext);

  useFocusEffect(
    useCallback(() => {
      const timerFiber = appRuntime.runFork(
        gameTimerFocusEffect(() => {
          if (!engine.getSnapshot().isWon) {
            replace("/pause");
          }
        }).pipe(Effect.tapCause(logErrorCause)),
      );

      return () => timerFiber.interruptUnsafe();
    }, [engine, replace]),
  );

  return null;
};
