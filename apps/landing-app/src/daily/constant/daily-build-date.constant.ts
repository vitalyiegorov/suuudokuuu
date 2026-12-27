import { getDailyDateString } from "@suuudokuuu/puzzle-forge";

import { isNotEmptyString } from "@rnw-community/shared";

const DAILY_BUILD_DATE_ENVIRONMENT_VARIABLE = "LANDING_BUILD_DATE";

const DAILY_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/u;

const resolveBuildDate = (): string => {
  const configuredDate = process.env[DAILY_BUILD_DATE_ENVIRONMENT_VARIABLE];

  return isNotEmptyString(configuredDate) && DAILY_DATE_PATTERN.test(configuredDate)
    ? configuredDate
    : getDailyDateString(Date.now());
};

export const DAILY_BUILD_DATE = resolveBuildDate();
