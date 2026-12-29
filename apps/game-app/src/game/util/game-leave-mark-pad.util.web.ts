import { isDefined } from "@rnw-community/shared";

import { GameMarkPadSelectorsEnum } from "../enum/game-mark-pad-selectors.enum.ts";
import { MarkModeButtonSelectorsEnum } from "../enum/mark-mode-button-selectors.enum.ts";

export const gameLeaveMarkPad = (): void => {
  if (
    isDefined(document.activeElement?.closest(`[data-testid="${GameMarkPadSelectorsEnum.Root}"]`))
  ) {
    document
      .querySelector<HTMLElement>(`[data-testid="${MarkModeButtonSelectorsEnum.Root}"]`)
      ?.focus();
  }
};
