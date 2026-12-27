import { DAILY_ARCHIVE_DATES } from "./daily-archive-dates.constant.ts";
import { DAILY_MONTH_KEY_LENGTH } from "./daily-month-key-length.constant.ts";

export const DAILY_ARCHIVE_MONTHS: readonly string[] = [
  ...new Set(DAILY_ARCHIVE_DATES.map((date) => date.slice(0, DAILY_MONTH_KEY_LENGTH))),
];
