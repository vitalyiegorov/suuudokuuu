import { msg } from "@lingui/core/macro";
import {
  CurrentRunService,
  isOutOfMistakes,
  RelaxedMaxMistakesConstant,
} from "@suuudokuuu/progress";
import * as Effect from "effect/Effect";
import * as FiberSet from "effect/FiberSet";
import * as MutableRef from "effect/MutableRef";
import * as Option from "effect/Option";
import * as Haptics from "expo-haptics";
import { ImpactFeedbackStyle } from "expo-haptics";
import { useEffect, useRef } from "react";

import { HomeHrefConstant } from "../../@generic/constant/home-href.constant.ts";
import { Alert } from "../../@generic/util/alert.util.ts";
import { announce } from "../../@generic/util/announce.util.ts";
import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { ChallengeLossReasonEnum } from "../../challenge/enum/challenge-loss-reason.enum.ts";
import { finishGameOnce } from "../../game/util/finish-game-once.util.ts";
import { appRuntime } from "../../storage/runtime/app.runtime.ts";
import { requestStoreReview } from "../util/request-store-review.util.ts";
import { subscribeMoves } from "../util/subscribe-moves.util.ts";

import type { FieldRefInterface } from "../../game/interface/field-ref.interface.ts";
import type { GameEventStateInterface } from "../../game/interface/game-event-state.interface.ts";
import type { FieldEngine } from "@suuudokuuu/field-core";
import type { RefObject } from "react";

const recordWin = Effect.fn("useGameEngineEvents.recordWin")(function* (
  { challengeTime, hasRival, router }: GameEventStateInterface,
  pendingWrites: Effect.Effect<unknown>,
) {
  const currentRunService = yield* CurrentRunService;
  yield* pendingWrites;
  const storedRun = hasRival ? yield* currentRunService.get : Option.none();
  const wonChallenge = Option.exists(storedRun, ({ elapsedTime }) => elapsedTime < challengeTime);
  yield* currentRunService.finish(true, wonChallenge);
  if (!hasRival) {
    router.replace("/winner");
  } else if (wonChallenge) {
    router.replace("/challenge-won");
  } else {
    router.replace({
      pathname: "/challenge-lost",
      params: { reason: ChallengeLossReasonEnum.Time },
    });
  }

  return !hasRival || wonChallenge;
});

const finishSolvedGame = (
  engine: FieldEngine,
  eventStateRef: RefObject<GameEventStateInterface>,
  pendingWrites: Effect.Effect<unknown>,
) => {
  const { haptics, router, t } = eventStateRef.current;
  announce(t(msg`Puzzle solved.`));
  haptics[1](ImpactFeedbackStyle.Heavy);
  const leaveUnsavedGame = () => {
    router.dismissTo(HomeHrefConstant);
    Alert(t(msg`Puzzle solved.`), t(msg`Your change could not be saved. Please try again.`));
  };
  finishGameOnce(
    engine,
    recordWin(eventStateRef.current, pendingWrites).pipe(
      Effect.tapCause(() => Effect.sync(leaveUnsavedGame)),
      Effect.flatMap((isCelebrationWin) => (isCelebrationWin ? requestStoreReview : Effect.void)),
    ),
  );
};

const subscribeResults = (
  engine: FieldEngine,
  eventStateRef: RefObject<GameEventStateInterface>,
  pendingWrites: Effect.Effect<unknown>,
) => {
  const unsubscribeMistake = engine.on("mistake", (mistake) => {
    const { hasRival, haptics, maxMistakes, router, t } = eventStateRef.current;
    appRuntime.runFork(
      Effect.flatMap(CurrentRunService, (currentRunService) =>
        currentRunService.mistake(mistake.cell),
      ).pipe(Effect.tapCause(logErrorCause)),
    );
    const mistakeCount = mistake.mistakes;
    if (!isOutOfMistakes(mistakeCount, maxMistakes)) {
      const mistakeText =
        maxMistakes < RelaxedMaxMistakesConstant
          ? msg`Wrong value. Mistake ${mistakeCount} of ${maxMistakes}.`
          : msg`Wrong value. Mistake ${mistakeCount}.`;
      announce(t(mistakeText));
      haptics[0](Haptics.NotificationFeedbackType.Error);

      return;
    }
    announce(t(msg`Wrong value. Too many mistakes, the run is over.`));
    haptics[1](ImpactFeedbackStyle.Heavy);
    finishGameOnce(
      engine,
      Effect.andThen(
        Effect.sync(() =>
          router.replace(
            hasRival
              ? {
                  pathname: "/challenge-lost",
                  params: { reason: ChallengeLossReasonEnum.Mistakes },
                }
              : "/loser",
          ),
        ),
        Effect.flatMap(CurrentRunService, (currentRunService) =>
          currentRunService.finish(false, hasRival, Effect.exit(pendingWrites)),
        ),
      ),
    );
  });
  const unsubscribeCompleted = engine.on("completed", () =>
    finishSolvedGame(engine, eventStateRef, pendingWrites),
  );

  return () => {
    unsubscribeMistake();
    unsubscribeCompleted();
  };
};

const subscribeEngine = Effect.fn("useGameEngineEvents.subscribeEngine")(function* (
  engine: FieldEngine,
  fieldRef: RefObject<FieldRefInterface | null>,
  eventStateRef: RefObject<GameEventStateInterface>,
) {
  const pendingClassifications = yield* FiberSet.make<unknown, never>();
  const lastMoveSave = MutableRef.make<Effect.Effect<unknown>>(Effect.void);
  const pendingWrites = Effect.suspend(() =>
    Effect.andThen(MutableRef.get(lastMoveSave), FiberSet.awaitEmpty(pendingClassifications)),
  );
  const unsubscribeMoves = subscribeMoves(engine, pendingClassifications, lastMoveSave);
  const unsubscribeFeedback = engine.on("moveApplied", (move) => {
    eventStateRef.current.haptics[0](Haptics.NotificationFeedbackType.Success);
    fieldRef.current?.triggerCellSuccess(move.cell);
    fieldRef.current?.triggerAnimation(move.scoredCells);
  });
  const unsubscribeMistakeFeedback = engine.on("mistake", (mistake) =>
    fieldRef.current?.triggerCellMistake(mistake.cell),
  );
  const unsubscribeResults = subscribeResults(engine, eventStateRef, pendingWrites);
  yield* Effect.addFinalizer(() =>
    Effect.sync(() => {
      unsubscribeMoves();
      unsubscribeFeedback();
      unsubscribeMistakeFeedback();
      unsubscribeResults();
    }).pipe(Effect.andThen(FiberSet.awaitEmpty(pendingClassifications))),
  );

  if (engine.getSnapshot().isWon) {
    const storedRun = yield* Effect.flatMap(CurrentRunService, (service) => service.get);
    if (Option.isSome(storedRun) && storedRun.value.sudokuString !== engine.Sudoku.toString()) {
      eventStateRef.current.openStoredGame(storedRun.value);
    } else {
      finishSolvedGame(engine, eventStateRef, pendingWrites);
    }
  }

  return yield* Effect.never;
}, Effect.scoped);

export const useGameEngineEvents = (
  engine: FieldEngine,
  fieldRef: RefObject<FieldRefInterface | null>,
  eventState: GameEventStateInterface,
): void => {
  const eventStateRef = useRef(eventState);
  useEffect(() => {
    eventStateRef.current = eventState;
  }, [eventState]);
  useEffect(() => {
    const subscriptionFiber = appRuntime.runFork(subscribeEngine(engine, fieldRef, eventStateRef));

    return () => subscriptionFiber.interruptUnsafe();
  }, [engine, fieldRef]);
};
