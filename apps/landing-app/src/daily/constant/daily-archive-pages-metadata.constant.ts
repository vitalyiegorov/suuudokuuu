import { buildDailyArchivePageMetadata } from "../util/build-daily-archive-page-metadata.util.ts";

import { DAILY_ARCHIVE_MONTHS } from "./daily-archive-months.constant.ts";

import type { PageMetadataInterface } from "../../seo/interface/page-metadata.interface.ts";

export const DAILY_ARCHIVE_PAGES_METADATA: readonly PageMetadataInterface[] =
  DAILY_ARCHIVE_MONTHS.map(buildDailyArchivePageMetadata);
