import { Sudoku, defaultSudokuConfig } from "@suuudokuuu/generator";
import { CurrentRunService } from "@suuudokuuu/progress";
import * as Effect from "effect/Effect";
import * as Fiber from "effect/Fiber";
import * as FiberSet from "effect/FiberSet";
import * as MutableRef from "effect/MutableRef";

import { isDefined } from "@rnw-community/shared";

import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { classifyTimelineMove } from "../../challenge/util/classify-timeline-move.util.ts";
import { gameGetFieldStatePayload } from "../../game/util/game-get-field-state-payload.util.ts";
import { appRuntime } from "../../storage/runtime/app.runtime.ts";

import type { FieldEngine } from "@suuudokuuu/field-core";
import type { CellInterface } from "@suuudokuuu/generator";

const classifyMove = Effect.fn("subscribeMoves.classifyMove")(function* (
  sudokuString: string,
  cell: CellInterface,
) {
  const cellIndex = cell.y * defaultSudokuConfig.fieldSize + cell.x;
  const preMoveString = `${sudokuString.slice(0, cellIndex)}.${sudokuString.slice(cellIndex + 1)}`;
  const currentRunService = yield* CurrentRunService;
  yield* currentRunService.classifyMove({
    cell,
    technique: classifyTimelineMove(Sudoku.fromString(preMoveString), cell),
  });
});

export const subscribeMoves = (
  engine: FieldEngine,
  pendingClassifications: FiberSet.FiberSet<unknown, never>,
  lastMoveSave: MutableRef.MutableRef<Effect.Effect<unknown>>,
) =>
  engine.on("moveApplied", (move) => {
    const moveSaveFiber = appRuntime.runFork(
      Effect.flatMap(CurrentRunService, (currentRunService) =>
        currentRunService.save({
          ...gameGetFieldStatePayload(engine),
          correctCell: move.cell,
          scoredCells: move.scoredCells,
          ...(isDefined(move.hintTechnique) && { hintTechnique: move.hintTechnique }),
        }),
      ).pipe(Effect.tapCause(logErrorCause)),
    );
    MutableRef.set(lastMoveSave, Fiber.join(moveSaveFiber));
    if (isDefined(move.hintTechnique)) {
      return;
    }
    const classification = classifyMove(engine.Sudoku.toString(), move.cell);
    FiberSet.addUnsafe(
      pendingClassifications,
      appRuntime.runFork(
        Effect.gen(function* () {
          yield* Effect.yieldNow;
          yield* classification;
        }).pipe(Effect.tapCause(logErrorCause)),
      ),
    );
  });
