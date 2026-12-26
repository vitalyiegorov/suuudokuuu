import { buildDailyPuzzlePageMetadata } from '../util/build-daily-puzzle-page-metadata.util.ts';

import { DAILY_ARCHIVE_DATES } from './daily-archive-dates.constant.ts';

import type { PageMetadataInterface } from '../../seo/interface/page-metadata.interface.ts';

export const DAILY_PUZZLE_PAGES_METADATA: readonly PageMetadataInterface[] = DAILY_ARCHIVE_DATES.map(buildDailyPuzzlePageMetadata);
