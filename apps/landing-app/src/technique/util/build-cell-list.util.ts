import { msg } from "@lingui/core/macro";

import type { I18n } from "@lingui/core";

export const buildCellList = (i18n: I18n, cellLabels: readonly string[]): string =>
  cellLabels.reduce((list, cellLabel) => i18n._(msg`${list}, ${cellLabel}`));
