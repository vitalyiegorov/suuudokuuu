import { useCurrentRunValue } from "./use-current-run-value.hook.ts";

export const useCanUseHistory = (): boolean =>
  useCurrentRunValue(({ isChallengeRun, maxMistakes }) => !isChallengeRun && maxMistakes !== 0);
