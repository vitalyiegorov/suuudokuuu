import { Sudoku, defaultSudokuConfig } from "@suuudokuuu/generator";
import { CurrentRunService } from "@suuudokuuu/progress";
import * as Effect from "effect/Effect";
import * as Fiber from "effect/Fiber";
import * as MutableRef from "effect/MutableRef";

import { isDefined } from "@rnw-community/shared";

import { logErrorCause } from "../../@generic/util/log-error-cause.util.ts";
import { classifyTimelineMove } from "../../challenge/util/classify-timeline-move.util.ts";
import { gameGetFieldStatePayload } from "../../game/util/game-get-field-state-payload.util.ts";
import { appRuntime } from "../../storage/runtime/app.runtime.ts";

import { awaitNextPaint } from "./await-next-paint.util.ts";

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
  lastMoveSave: MutableRef.MutableRef<Effect.Effect<unknown>>,
) =>
  engine.on("moveApplied", (move) => {
    const savedMove = {
      ...gameGetFieldStatePayload(engine),
      correctCell: move.cell,
      scoredCells: move.scoredCells,
      ...(isDefined(move.hintTechnique) && { hintTechnique: move.hintTechnique }),
    };
    const classification = isDefined(move.hintTechnique)
      ? Effect.void
      : classifyMove(engine.Sudoku.toString(), move.cell).pipe(Effect.catchCause(logErrorCause));
    const moveSaveFiber = appRuntime.runFork(
      Effect.flatMap(CurrentRunService, (currentRunService) =>
        currentRunService.writeAfter(
          move.scoredCells.isWon ? Effect.void : awaitNextPaint,
          Effect.andThen(currentRunService.save(savedMove), classification),
        ),
      ).pipe(Effect.tapCause(logErrorCause)),
    );
    MutableRef.set(lastMoveSave, Fiber.join(moveSaveFiber));
  });
