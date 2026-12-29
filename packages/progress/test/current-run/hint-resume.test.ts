import { expect } from "bun:test";

import { describe, it } from "@effect/vitest";
import { FieldEngine, findHintStepScript } from "@suuudokuuu/field-core";
import { DifficultyEnum } from "@suuudokuuu/generator";
import * as Effect from "effect/Effect";
import * as Option from "effect/Option";
import * as Struct from "effect/Struct";

import { initialCurrentRun } from "../../src/current-run/constant/initial-current-run.constant.ts";
import { CurrentRunService } from "../../src/current-run/service/current-run.service.ts";
import { ProgressTestLayer } from "../@generic/layer/progress-test.layer.ts";

const board = "000070940070090005300005070087400100463080000000007080800700000700000028050268000";

describe("committed hint deductions", () => {
  it.effect.each(["no notes", "pencil notes", "auto candidates"])(
    "survive resume and undo/redo with %s",
    (noteMode) =>
      Effect.gen(function* () {
        const service = yield* CurrentRunService;
        const engine = new FieldEngine({
          sudokuString: board,
          difficulty: DifficultyEnum.Medium,
          showAutoCandidates: noteMode === "auto candidates",
        });

        if (noteMode === "pencil notes") {
          for (const cell of engine.Sudoku.Field.flat().filter((fieldCell) =>
            engine.Sudoku.isBlankCell(fieldCell),
          )) {
            for (const value of engine.Sudoku.getCellCandidates(cell)) {
              engine.toggleCandidate(cell, value);
            }
          }
        }

        yield* service.start({ ...initialCurrentRun, ...engine.serialize() });

        const firstScript =
          findHintStepScript(engine.Sudoku) ?? expect.unreachable("Expected a first hint script");

        expect(firstScript.placement).toBeUndefined();

        engine.startStepScript(firstScript);
        yield* service.hint(firstScript.eliminations);
        engine.applyStepScript();

        const progressedState = engine.serialize();
        const nextScript =
          findHintStepScript(engine.Sudoku, progressedState.eliminatedCandidates) ??
          expect.unreachable("Expected a next hint script");

        expect(nextScript.eliminations).not.toStrictEqual(firstScript.eliminations);
        expect(Option.getOrThrow(yield* service.get).eliminatedCandidates).toStrictEqual(
          progressedState.eliminatedCandidates,
        );

        engine.undo();
        yield* service.undo(
          Struct.pick(engine.serialize(), [
            "sudokuString",
            "candidates",
            "cellMarks",
            "eliminatedCandidates",
          ]),
        );

        expect(Option.getOrThrow(yield* service.get).eliminatedCandidates).toStrictEqual({});

        engine.redo();
        yield* service.redo(
          Struct.pick(engine.serialize(), [
            "sudokuString",
            "candidates",
            "cellMarks",
            "eliminatedCandidates",
          ]),
        );

        const persistedRun = Option.getOrThrow(yield* service.get);
        const restored = new FieldEngine({
          ...persistedRun,
          candidates: Object.fromEntries(
            Object.entries(persistedRun.candidates).map(([key, values]) => [key, [...values]]),
          ),
          eliminatedCandidates: Object.fromEntries(
            Object.entries(persistedRun.eliminatedCandidates).map(([key, values]) => [
              key,
              [...values],
            ]),
          ),
        });

        expect(restored.serialize()).toStrictEqual(progressedState);
        expect(restored.getSnapshot().canUndo).toBe(false);
        expect(
          findHintStepScript(restored.Sudoku, restored.getSnapshot().eliminatedCandidates),
        ).toStrictEqual(nextScript);
      }).pipe(Effect.provide(ProgressTestLayer)),
  );
});
