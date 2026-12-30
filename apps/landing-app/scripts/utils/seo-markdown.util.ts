import { isDefined, isPositiveNumber, isString } from "@rnw-community/shared";

import { BING_SITE_URL } from "./bing-webmaster.util.ts";
import { toIsoDay } from "./report-date.util.ts";
import { TOP_ROW_LIMIT } from "./search-console.util.ts";

import type { BingReportInterface } from "./bing-webmaster.util.ts";
import type { CoreWebVitalsReportInterface } from "./core-web-vitals.util.ts";
import type { RequestCountInterface, RequestLogReportInterface } from "./request-logs.util.ts";
import type {
  ProtectedPageRowInterface,
  SearchConsoleReportInterface,
  SearchRowInterface,
} from "./search-console.interface.ts";

const PERCENT_SCALE = 100;
const MINUTE_TEXT_LENGTH = 16;

export interface SeoReportInterface {
  generatedAt: string;
  origin: string;
  searchConsole: SearchConsoleReportInterface | null;
  coreWebVitals: CoreWebVitalsReportInterface | null;
  readonly bing: BingReportInterface | string;
}

const formatCount = (value: number): string => value.toLocaleString("en-US");

const formatPercent = (value: number): string => `${(value * PERCENT_SCALE).toFixed(2)}%`;

const formatPosition = (value: number): string => value.toFixed(1);

const formatChange = (
  current: number,
  previous: number,
  format: (value: number) => string,
): string => {
  const difference = current - previous;
  const sign = difference < 0 ? "" : "+";
  const relative =
    previous === 0 ? "" : ` (${sign}${((difference / previous) * PERCENT_SCALE).toFixed(1)}%)`;

  return `${sign}${format(difference)}${relative}`;
};

const buildTable = (headers: string[], rows: string[][]): string =>
  [
    `| ${headers.join(" | ")} |`,
    `| ${headers.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${row.join(" | ")} |`),
  ].join("\n");

const buildComparisonTable = (
  rows: readonly (readonly [string, number, number, (value: number) => string])[],
): string =>
  buildTable(
    ["Metric", "Last 28 days", "Prior 28 days", "Change"],
    rows.map(([label, current, previous, format]) => [
      label,
      format(current),
      format(previous),
      formatChange(current, previous, format),
    ]),
  );

const buildRowsTable = (label: string, rows: SearchRowInterface[]): string =>
  buildTable(
    [label, "Clicks", "Impressions", "CTR", "Position"],
    rows.map((row) => [
      row.key,
      formatCount(row.clicks),
      formatCount(row.impressions),
      formatPercent(row.ctr),
      formatPosition(row.position),
    ]),
  );

const buildProtectedPagesTable = (rows: ProtectedPageRowInterface[]): string =>
  buildTable(
    ["Page", "Clicks", "Change", "Position", "Change", "Check"],
    rows.map(({ current, needsAttention, path, previous }) => [
      path,
      formatCount(current.clicks),
      formatChange(current.clicks, previous.clicks, formatCount),
      isPositiveNumber(current.position) ? formatPosition(current.position) : "no data",
      isPositiveNumber(current.position) && isPositiveNumber(previous.position)
        ? formatChange(current.position, previous.position, formatPosition)
        : "",
      needsAttention ? "look at this page" : "",
    ]),
  );

const buildSearchConsoleMarkdown = (report: SearchConsoleReportInterface): string => {
  const { current, previous } = report;
  const totalsTable = buildComparisonTable([
    ["Clicks", current.totals.clicks, previous.totals.clicks, formatCount],
    ["Impressions", current.totals.impressions, previous.totals.impressions, formatCount],
    ["CTR", current.totals.ctr, previous.totals.ctr, formatPercent],
    ["Average position", current.totals.position, previous.totals.position, formatPosition],
  ]);
  const sitemapTable = buildTable(
    ["Sitemap", "Last downloaded", "Submitted", "Indexed", "Errors", "Warnings"],
    report.sitemaps.map((sitemap) => [
      sitemap.path,
      sitemap.lastDownloaded,
      formatCount(sitemap.submitted),
      formatCount(sitemap.indexed),
      formatCount(sitemap.errors),
      formatCount(sitemap.warnings),
    ]),
  );

  return [
    `### Search Console — ${report.property}`,
    `${current.range.start} → ${current.range.end} against ${previous.range.start} → ${previous.range.end}`,
    totalsTable,
    "### Protected pages",
    buildProtectedPagesTable(report.protectedPages),
    `### Top ${TOP_ROW_LIMIT} queries`,
    buildRowsTable("Query", report.topQueries),
    `### Top ${TOP_ROW_LIMIT} pages`,
    buildRowsTable("Page", report.topPages),
    "### Striking distance queries",
    buildRowsTable("Query", report.strikingDistanceQueries),
    "### Low-CTR pages",
    buildRowsTable("Page", report.lowCtrPages),
    "### By locale",
    buildRowsTable("Locale", report.byLocale),
    "### By section",
    buildRowsTable("Section", report.bySection),
    "### Countries",
    buildRowsTable("Country", report.countries),
    "### Devices",
    buildRowsTable("Device", report.devices),
    "### Sitemaps",
    sitemapTable,
  ].join("\n\n");
};

const buildCoreWebVitalsMarkdown = (report: CoreWebVitalsReportInterface): string =>
  [
    `### Core Web Vitals — CrUX field data for ${report.origin}`,
    buildTable(
      ["Metric", "p75", "Good", "Needs improvement", "Poor"],
      report.metrics.map((metric) => [
        metric.metric,
        formatCount(metric.p75),
        formatPercent(metric.good),
        formatPercent(metric.needsImprovement),
        formatPercent(metric.poor),
      ]),
    ),
  ].join("\n\n");

const buildBingMarkdown = (report: BingReportInterface | string): string => {
  const heading = `### Bing — ${BING_SITE_URL}`;

  if (isString(report)) {
    return `${heading}\n\n${report}`;
  }

  const { current, previous, currentRange, previousRange } = report;

  return [
    heading,
    `${currentRange.start} → ${currentRange.end} against ${previousRange.start} → ${previousRange.end}`,
    buildComparisonTable([
      ["Clicks", current.clicks, previous.clicks, formatCount],
      ["Impressions", current.impressions, previous.impressions, formatCount],
      ["CTR", current.ctr, previous.ctr, formatPercent],
    ]),
    `### Top ${TOP_ROW_LIMIT} Bing queries`,
    buildRowsTable("Query", report.topQueries),
  ].join("\n\n");
};

const buildCountsTable = (label: string, rows: readonly RequestCountInterface[]): string =>
  buildTable(
    [label, "Requests"],
    rows.map(({ count, key }) => [`\`${key.replaceAll(/[`|\s]/gu, "")}\``, formatCount(count)]),
  );

const formatMinute = (time: string): string => time.slice(0, MINUTE_TEXT_LENGTH).replace("T", " ");

export const buildRequestLogMarkdown = ({
  aiCrawlers,
  end,
  hasGap,
  hasMore,
  missingPages,
  start,
  statuses,
  total,
}: RequestLogReportInterface): string =>
  [
    "### Requests — one day of Vercel logs",
    [
      `${formatMinute(start)} to ${formatMinute(end)} UTC: ${formatCount(total)} requests.`,
      ...(hasMore ? ["The logs hold more requests than were read."] : []),
      ...(hasGap ? ["Vercel could not read part of this period."] : []),
    ].join(" "),
    buildCountsTable("Status", statuses),
    "### Missing pages (404) in the site’s own sections",
    missingPages.length > 0 ? buildCountsTable("Path", missingPages) : "None asked for twice.",
    "### AI crawlers, by the name they send",
    aiCrawlers.length > 0 ? buildCountsTable("Crawler", aiCrawlers) : "None seen.",
  ].join("\n\n");

export const buildMarkdown = (report: SeoReportInterface, reportPath: string): string => {
  const sections = [
    `## SEO report — ${toIsoDay(new Date(report.generatedAt))}`,
    ...(isDefined(report.searchConsole) ? [buildSearchConsoleMarkdown(report.searchConsole)] : []),
    buildBingMarkdown(report.bing),
    ...(isDefined(report.coreWebVitals) ? [buildCoreWebVitalsMarkdown(report.coreWebVitals)] : []),
    `Raw snapshot: \`${reportPath}\``,
  ];

  return `${sections.join("\n\n")}\n`;
};
