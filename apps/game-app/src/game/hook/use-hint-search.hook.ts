import { useAtom } from "@effect/atom-react/Hooks";
import { RegistryContext } from "@effect/atom-react/RegistryContext";
import { findHintStepScript, HintLevelEnum } from "@suuudokuuu/field-core";
import { SolutionTechniqueEnum } from "@suuudokuuu/techniques";
import * as Effect from "effect/Effect";
import { use, useEffect, useRef } from "react";

import { emptyFn, isDefined } from "@rnw-community/shared";

import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { appRuntime } from "../../storage/runtime/app.runtime.ts";
import { LoaderPaintDelayMillisecondsConstant } from "../constant/loader-paint-delay-milliseconds.constant.ts";
import { GameContext } from "../context/game.context.ts";
import { hintSearchAtom } from "../store/hint-search-atom.store.ts";
import { runCurrentRunCommand } from "../util/run-current-run-command.util.ts";

import type { FieldEngine, StepScriptInterface } from "@suuudokuuu/field-core";
import type * as Fiber from "effect/Fiber";

const gameStartHintStepScript = (engine: FieldEngine, stepScript: StepScriptInterface): void => {
  if (stepScript.technique === SolutionTechniqueEnum.Guess) {
    engine.startStepScript(stepScript);
  } else {
    engine.startStepScript(stepScript, HintLevelEnum.TECHNIQUE);
  }

  void runCurrentRunCommand((currentRunService) =>
    currentRunService.openHint(stepScript.technique),
  ).catch(emptyFn);
};

export const useHintSearch = () => {
  const { engine } = use(GameContext);
  const registry = use(RegistryContext);
  const searchFiberRef = useRef<Fiber.Fiber<void> | null>(null);
  const [isSearchingHint, setIsSearchingHint] = useAtom(hintSearchAtom);

  const searchHint = (beforeSearch: () => void = emptyFn) => {
    if (registry.get(hintSearchAtom)) {
      return;
    }

    setIsSearchingHint(true);
    searchFiberRef.current = appRuntime.runFork(
      Effect.sleep(LoaderPaintDelayMillisecondsConstant).pipe(
        Effect.andThen(
          Effect.sync(() => {
            beforeSearch();

            const { eliminatedCandidates, hintEliminationStreak } = engine.getSnapshot();
            const stepScript = findHintStepScript(
              engine.Sudoku,
              eliminatedCandidates,
              hintEliminationStreak,
            );

            if (isDefined(stepScript)) {
              gameStartHintStepScript(engine, stepScript);
            }
          }),
        ),
        Effect.tapCause(logErrorCause),
        Effect.ensuring(
          Effect.sync(() => {
            searchFiberRef.current = null;
            setIsSearchingHint(false);
          }),
        ),
      ),
    );
  };

  useEffect(() => () => searchFiberRef.current?.interruptUnsafe(), []);

  return { isSearchingHint, searchHint };
};
