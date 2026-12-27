import { expect, afterEach, vi } from "bun:test";

import { it } from "@effect/vitest";
import { FieldEngine, findHintStepScript } from "@suuudokuuu/field-core";
import { DifficultyEnum } from "@suuudokuuu/generator";
import * as Effect from "effect/Effect";

import { OpenAiWidgetState } from "../../src/widget/class/open-ai-widget-state.class.ts";

const puzzle = "....7.94..7..9...53....5.7..874..1..463.8.........7.8.8..7.....7......28.5.268...";
const savedProgress = {
  puzzle: {
    puzzle,
    difficulty: DifficultyEnum.Hell,
    rating: 7.5,
    playUrl: "https://www.suuudokuuu.com/shared/_saved-puzzle",
  },
  progress: puzzle,
  candidates: {},
  mistakes: 0,
  elapsedSeconds: 30,
};

afterEach(() => void vi.unstubAllGlobals());

it.effect("loads an older save with no candidate eliminations", () =>
  Effect.sync(() => {
    vi.stubGlobal("window", { openai: { widgetState: savedProgress } });

    expect(new OpenAiWidgetState().restoreGame(null)?.progress).toStrictEqual({
      ...savedProgress,
      eliminatedCandidates: {},
    });
  }),
);

it.effect("resumes an elimination-only hint and advances to the next deduction", () =>
  Effect.sync(() => {
    const engine = new FieldEngine({
      sudokuString: puzzle,
      difficulty: savedProgress.puzzle.difficulty,
    });
    const firstHint =
      findHintStepScript(engine.Sudoku) ?? expect.unreachable("Expected a first hint");
    expect(firstHint.placement).toBeUndefined();
    engine.startStepScript(firstHint);
    engine.applyStepScript();
    const { eliminatedCandidates, sudokuString } = engine.getSnapshot();

    vi.stubGlobal("window", {
      openai: { widgetState: { ...savedProgress, progress: sudokuString, eliminatedCandidates } },
    });
    const progress =
      new OpenAiWidgetState().restoreGame(null)?.progress ??
      expect.unreachable("Expected progress");
    const resumedEngine = new FieldEngine({
      sudokuString: progress.progress,
      difficulty: progress.puzzle.difficulty,
      eliminatedCandidates: Object.fromEntries(
        Object.entries(progress.eliminatedCandidates).map(([key, values]) => [key, [...values]]),
      ),
    });
    const resumedSnapshot = resumedEngine.getSnapshot();
    const nextHint =
      findHintStepScript(resumedEngine.Sudoku, resumedSnapshot.eliminatedCandidates) ??
      expect.unreachable("Expected a next hint");

    expect(resumedSnapshot.sudokuString).toBe(puzzle);
    expect(resumedSnapshot.eliminatedCandidates).toStrictEqual({
      "0-2": [6],
      "1-2": [6],
      "2-2": [6],
    });
    expect(progress.elapsedSeconds).toBe(savedProgress.elapsedSeconds);
    expect(nextHint.eliminations).not.toStrictEqual(firstHint.eliminations);
  }),
);

it.effect.each([
  {
    reason: "a foreign play URL",
    widgetState: {
      ...savedProgress,
      puzzle: { ...savedProgress.puzzle, playUrl: "https://example.com/shared/_saved-puzzle" },
    },
  },
  {
    reason: "a missing given",
    widgetState: { ...savedProgress, progress: puzzle.replace("7", ".") },
  },
  {
    reason: "conflicting entries",
    widgetState: { ...savedProgress, progress: `7${puzzle.slice(1)}` },
  },
])("falls back to the tool puzzle for $reason", ({ widgetState }) =>
  Effect.sync(() => {
    vi.stubGlobal("window", { openai: { widgetState } });
    const toolPuzzle = {
      ...savedProgress.puzzle,
      playUrl: "https://www.suuudokuuu.com/shared/_tool-puzzle",
    };

    expect(new OpenAiWidgetState().restoreGame(toolPuzzle)).toStrictEqual({
      puzzle: toolPuzzle,
      key: 0,
    });
  }),
);
