import { DAILY_ARCHIVE_DATES } from "../../../../daily/constant/daily-archive-dates.constant.ts";
import { DailyPuzzlePage } from "../../../../daily/screen/daily-puzzle-page.screen.tsx";
import { buildDailyPuzzlePageMetadata } from "../../../../daily/util/build-daily-puzzle-page-metadata.util.ts";
import { buildPageMetadata } from "../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ date: string }>;
}

export const dynamicParams = false;

export const generateStaticParams = () => DAILY_ARCHIVE_DATES.map((date) => ({ date }));

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(buildDailyPuzzlePageMetadata((await params).date));

const DailyPuzzleRoute = async ({ params }: Props) => (
  <DailyPuzzlePage date={(await params).date} />
);

export default DailyPuzzleRoute;
