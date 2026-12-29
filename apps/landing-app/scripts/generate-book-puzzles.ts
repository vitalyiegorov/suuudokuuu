import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, workerData } from "node:worker_threads";

import { forgePuzzle } from "@suuudokuuu/puzzle-forge";

import { isDefined, isNumber } from "@rnw-community/shared";

import { GENERATED_DIFFICULTY_LADDER } from "../src/difficulty/constant/generated-difficulty-ladder.constant.ts";
import { PRINTABLE_BOOKLET_SIZE } from "../src/printable/constant/printable-booklet-size.constant.ts";

import { handleGeneratorError } from "./utils/handle-generator-error.util.ts";
import { runInWorker } from "./utils/run-in-worker.util.ts";

import type { GeneratedDifficultyType } from "../src/difficulty/type/generated-difficulty.type.ts";

const SCRIPT_PATH = import.meta.filename;
const PUZZLES_FILE_PATH = fileURLToPath(
  new URL("../src/printable/constant/printable-book-puzzles.constant.ts", import.meta.url),
);
const FORGE_ATTEMPT_BUDGET = 256;
const SEEDS_PER_LEVEL = 1000 * 1000;
const PUZZLES_PER_LEVEL =
  PRINTABLE_BOOKLET_SIZE + PRINTABLE_BOOKLET_SIZE / GENERATED_DIFFICULTY_LADDER.length;

const forgeLevel = (difficulty: GeneratedDifficultyType, firstSeed: number): string => {
  const puzzles = new Set<string>();

  for (let seed = firstSeed; puzzles.size < PUZZLES_PER_LEVEL; seed += 1) {
    const forged = forgePuzzle(difficulty, FORGE_ATTEMPT_BUDGET, seed);

    if (forged.isInBand) {
      puzzles.add(forged.sudoku.toString());
    }
  }

  return Array.from(puzzles).join("");
};

const generateBookPuzzles = async (): Promise<void> => {
  const levels = await Promise.all(
    GENERATED_DIFFICULTY_LADDER.map(
      async (difficulty, levelIndex) =>
        `  [DifficultyEnum.${difficulty}]:\n    "${String(await runInWorker(SCRIPT_PATH, levelIndex))}",`,
    ),
  );

  writeFileSync(
    PUZZLES_FILE_PATH,
    [
      'import { DifficultyEnum } from "@suuudokuuu/generator";',
      "",
      'import type { GeneratedDifficultyType } from "../../difficulty/type/generated-difficulty.type.ts";',
      "",
      "export const PRINTABLE_BOOK_PUZZLES: Readonly<Record<GeneratedDifficultyType, string>> = {",
      ...levels,
      "};",
      "",
    ].join("\n"),
  );
};

if (isMainThread) {
  await generateBookPuzzles().catch(handleGeneratorError);
} else if (isNumber(workerData)) {
  const difficulty = GENERATED_DIFFICULTY_LADDER[workerData];

  if (isDefined(difficulty)) {
    parentPort?.postMessage(forgeLevel(difficulty, (workerData + 1) * SEEDS_PER_LEVEL), []);
  }
}
