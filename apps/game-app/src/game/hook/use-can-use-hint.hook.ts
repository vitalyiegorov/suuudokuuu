import { DifficultyEnum } from "@suuudokuuu/generator";

import { useSettings } from "../../preference/hook/use-settings.hook.ts";

import { useCurrentRunValue } from "./use-current-run-value.hook.ts";

const gatedDifficulties = new Set<DifficultyEnum>([
  DifficultyEnum.Nightmare,
  DifficultyEnum.Hell,
  DifficultyEnum.Infinity,
]);

export const useCanUseHint = (): boolean => {
  const difficulty = useCurrentRunValue((currentRun) => currentRun.difficulty);
  const isChallengeRun = useCurrentRunValue((currentRun) => currentRun.isChallengeRun);
  const { allowHintsOnHardDifficulties } = useSettings();

  return !isChallengeRun && (!gatedDifficulties.has(difficulty) || allowHintsOnHardDifficulties);
};
