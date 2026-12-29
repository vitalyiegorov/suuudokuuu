import { isNotEmptyString } from "@rnw-community/shared";

import { useCurrentRunValue } from "./use-current-run-value.hook.ts";
import { useShownRunValue } from "./use-shown-run-value.hook.ts";

export const useIsGameStarted = () =>
  useShownRunValue(useCurrentRunValue((currentRun) => isNotEmptyString(currentRun.sudokuString)));
