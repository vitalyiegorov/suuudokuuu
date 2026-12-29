import { getDayStreak } from "@suuudokuuu/progress";
import {
  findDailyDifficulty,
  getDailyDateString,
  getDailyDayNumber,
} from "@suuudokuuu/puzzle-forge";
import * as Clock from "effect/Clock";
import * as Duration from "effect/Duration";
import * as Effect from "effect/Effect";
import * as Schedule from "effect/Schedule";
import { useFocusEffect } from "expo-router";
import { use, useCallback, useState } from "react";

import { isNotEmptyString } from "@rnw-community/shared";

import { GameContext } from "../../game/context/game.context.ts";
import { useCurrentRun } from "../../game/hook/use-current-run.hook.ts";
import { useShownRunValue } from "../../game/hook/use-shown-run-value.hook.ts";
import { usePlayerStats } from "../../history/hook/use-player-stats.hook.ts";
import { useSettings } from "../../preference/hook/use-settings.hook.ts";
import { appRuntime } from "../../storage/runtime/app.runtime.ts";

import type { DifficultyEnum } from "@suuudokuuu/generator";

type DailyStatusType = "available" | "completed" | "inProgress";

const dailyGetStatus = (
  todayDayNumber: number,
  completedDayNumbers: readonly number[],
  runDayNumber: number,
): DailyStatusType => {
  if (completedDayNumbers.includes(todayDayNumber)) {
    return "completed";
  }

  if (runDayNumber === todayDayNumber) {
    return "inProgress";
  }

  return "available";
};

interface DailyChallengeInterface {
  readonly bestStreak: number;
  readonly completedDayNumbers: readonly number[];
  readonly difficulty: DifficultyEnum | undefined;
  readonly firstGameDayNumber: number;
  readonly isCreatingGame: boolean;
  readonly nowMs: number;
  readonly startDaily: () => void;
  readonly status: DailyStatusType;
  readonly streak: number;
  readonly todayDateString: string;
  readonly todayDayNumber: number;
}

export const useDailyChallenge = (): DailyChallengeInterface => {
  const { createDaily, isCreatingGame } = use(GameContext);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const {
    dailyBestStreak: bestStreak,
    dailyCompletedDayNumbers: completedDayNumbers,
    playedDayNumbers,
  } = usePlayerStats();
  const { dailyDayNumber: runDayNumber, sudokuString } = useShownRunValue(useCurrentRun());
  const maxMistakes = useSettings().lastGameMaxMistakes;
  const isGameStarted = isNotEmptyString(sudokuString);

  useFocusEffect(
    useCallback(() => {
      const clockFiber = appRuntime.runFork(
        Clock.currentTimeMillis.pipe(
          Effect.flatMap((currentMs) => Effect.sync(() => setNowMs(currentMs))),
          Effect.repeat(Schedule.spaced(Duration.minutes(1))),
        ),
      );

      return () => clockFiber.interruptUnsafe();
    }, []),
  );

  const todayDateString = getDailyDateString(nowMs);
  const todayDayNumber = getDailyDayNumber(todayDateString);
  const activeRunDayNumber = isGameStarted ? runDayNumber : 0;

  return {
    bestStreak,
    completedDayNumbers,
    difficulty: findDailyDifficulty(todayDayNumber),
    firstGameDayNumber: playedDayNumbers.at(0) ?? todayDayNumber,
    isCreatingGame,
    nowMs,
    startDaily: () => createDaily(maxMistakes),
    status: dailyGetStatus(todayDayNumber, completedDayNumbers, activeRunDayNumber),
    streak: getDayStreak(completedDayNumbers, todayDayNumber),
    todayDateString,
    todayDayNumber,
  };
};
