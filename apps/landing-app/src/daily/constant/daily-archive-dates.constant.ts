import { getDailyDateString, getDailyDayNumber } from "@suuudokuuu/puzzle-forge";

import { DAILY_BUILD_DATE } from "./daily-build-date.constant.ts";

const DAILY_ARCHIVE_START_DATE = "2026-09-15";

const MILLISECONDS_PER_DAY = 86_400_000;

const firstDayNumber = getDailyDayNumber(DAILY_ARCHIVE_START_DATE);

const lastDayNumber = getDailyDayNumber(DAILY_BUILD_DATE);

export const DAILY_ARCHIVE_DATES: readonly string[] = Array.from(
  { length: lastDayNumber - firstDayNumber + 1 },
  (_, offset) => getDailyDateString((lastDayNumber - offset) * MILLISECONDS_PER_DAY),
);
