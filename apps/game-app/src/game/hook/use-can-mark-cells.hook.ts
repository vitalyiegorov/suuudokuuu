import { useSettings } from "../../preference/hook/use-settings.hook.ts";

import { useCurrentRunValue } from "./use-current-run-value.hook.ts";

export const useCanMarkCells = (): boolean => {
  const { showColorMarks } = useSettings();
  const isChallengeRun = useCurrentRunValue((currentRun) => currentRun.isChallengeRun);

  return showColorMarks && !isChallengeRun;
};
