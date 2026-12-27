import { expect } from "bun:test";

import { describe, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as Exit from "effect/Exit";
import * as Fiber from "effect/Fiber";
import * as Latch from "effect/Latch";
import * as Option from "effect/Option";
import * as Ref from "effect/Ref";

import { initialCurrentRun } from "../../src/current-run/constant/initial-current-run.constant.ts";
import { CurrentRunService } from "../../src/current-run/service/current-run.service.ts";
import { ProgressTestLayer } from "../@generic/layer/progress-test.layer.ts";

const startedSudokuString =
  "530070000600195000098000060800060003400803001700020006060000280000419005000080079";
const placedSudokuString = `534${startedSudokuString.slice(3)}`;

const saveRun = Effect.flatMap(CurrentRunService, (service) =>
  service.start({ ...initialCurrentRun, sudokuString: startedSudokuString }),
);

const enterNewRun = <E>(
  storeRun: (service: CurrentRunService["Service"]) => Effect.Effect<void>,
  openRun: Effect.Effect<void, E>,
) => Effect.flatMap(CurrentRunService, (service) => service.enter(storeRun(service), openRun));

const getRun = Effect.flatMap(CurrentRunService, (service) => service.get).pipe(
  Effect.map(Option.getOrThrow),
);

describe("CurrentRunService.enter", () => {
  it.effect("keeps the saved run when the new game fails before it is stored", () =>
    Effect.gen(function* () {
      yield* saveRun;
      const savedRun = yield* getRun;

      const exit = yield* Effect.exit(
        enterNewRun(() => Effect.die("the new game was not stored"), Effect.void),
      );

      expect(Exit.isFailure(exit)).toBe(true);
      expect(yield* getRun).toStrictEqual(savedRun);
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("removes the new run when opening it fails after it was stored", () =>
    Effect.gen(function* () {
      const currentRunService = yield* CurrentRunService;

      yield* saveRun;
      const failure = yield* Effect.flip(
        enterNewRun(
          (service) => service.load({ ...initialCurrentRun, sudokuString: placedSudokuString }),
          Effect.fail("the board did not open"),
        ),
      );

      expect(failure).toBe("the board did not open");
      expect(Option.isNone(yield* currentRunService.get)).toBe(true);
    }).pipe(Effect.provide(ProgressTestLayer)),
  );

  it.effect("finishes opening a stored run when the player leaves meanwhile", () =>
    Effect.gen(function* () {
      const stored = yield* Latch.make();
      const opened = yield* Ref.make(false);

      yield* saveRun;
      const entering = yield* Effect.forkChild(
        enterNewRun(
          (service) =>
            Effect.andThen(
              service.load({ ...initialCurrentRun, sudokuString: placedSudokuString }),
              stored.open,
            ),
          Effect.andThen(Effect.yieldNow, Ref.set(opened, true)),
        ),
      );
      yield* stored.await;
      yield* Fiber.interrupt(entering);

      expect(yield* Ref.get(opened)).toBe(true);
      expect((yield* getRun).sudokuString).toBe(placedSudokuString);
    }).pipe(Effect.provide(ProgressTestLayer)),
  );
});
