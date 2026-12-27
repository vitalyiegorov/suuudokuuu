import { DAILY_ARCHIVE_MONTHS } from "../../../../../daily/constant/daily-archive-months.constant.ts";
import { DailyArchivePage } from "../../../../../daily/screen/daily-archive-page.screen.tsx";
import { buildDailyArchivePageMetadata } from "../../../../../daily/util/build-daily-archive-page-metadata.util.ts";
import { buildPageMetadata } from "../../../../../seo/util/build-page-metadata.util.ts";

import type { Metadata } from "next";

interface Props {
  params: Promise<{ month: string }>;
}

export const dynamicParams = false;

export const generateStaticParams = () => DAILY_ARCHIVE_MONTHS.map((month) => ({ month }));

export const generateMetadata = async ({ params }: Props): Promise<Metadata> =>
  buildPageMetadata(buildDailyArchivePageMetadata((await params).month));

const DailyArchiveRoute = async ({ params }: Props) => (
  <DailyArchivePage month={(await params).month} />
);

export default DailyArchiveRoute;
