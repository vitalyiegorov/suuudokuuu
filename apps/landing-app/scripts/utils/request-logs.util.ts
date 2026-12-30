import { execFileSync } from "node:child_process";

import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";

import {
  isDefined,
  isEmptyString,
  isNotEmptyArray,
  isNumber,
  isString,
} from "@rnw-community/shared";

import { SUPPORTED_LOCALES } from "../../src/i18n/constant/supported-locales.constant.ts";
import { PAGE_METADATA_REGISTRY } from "../../src/indexing/constant/page-metadata-registry.constant.ts";
import { AI_CRAWLER_USER_AGENTS } from "../../src/seo/constant/ai-crawler-user-agents.constant.ts";

import { readRecord, readRequiredString, readString } from "./read-json.util.ts";

const LOG_COMMAND = [
  "--no-install",
  "vercel",
  "logs",
  "requests",
  "--scope",
  "vitalyiegorovs-projects",
  "--limit",
  "10000",
  "--json",
];
const FIRST_PAGE_ARGUMENTS = [
  "--project",
  "suuudokuuu",
  "--environment",
  "production",
  "--since",
  "24h",
];
const MAXIMUM_OUTPUT_BYTES = 256_000_000;
const MAXIMUM_LOG_PAGES = 10;
const MISSING_PAGE_LIMIT = 10;
const MISSING_PAGE_MINIMUM_REQUESTS = 2;
const PUBLISHED_PATH_PATTERN =
  /^(?:\/(?:pt-BR|(?:[a-z]{1,20}|\d{1,4})(?:-(?:[a-z]{1,20}|\d{1,4})){0,9}))+(?:\.[a-z]{2,4})?\/?$/u;
const LOCALE_PREFIX_PATTERN = new RegExp(`^/(?:${SUPPORTED_LOCALES.join("|")})(?=/)`, "iu");
const NOT_FOUND_STATUS = 404;

class RequestLogsError extends Schema.TaggedError<
  RequestLogsError,
  { readonly brand: unique symbol }
>()("RequestLogsError", { message: Schema.String }) {}

interface RequestLogInterface {
  readonly path: string;
  readonly status: number;
  readonly userAgent: string;
}

interface RequestLogPageInterface {
  readonly requests: readonly RequestLogInterface[];
  readonly start: string;
  readonly end: string;
  readonly hasGap: boolean;
  readonly hasMore: boolean;
  readonly next: string | null;
}

export interface RequestCountInterface {
  readonly key: string;
  readonly count: number;
}

export interface RequestLogReportInterface {
  readonly start: string;
  readonly end: string;
  readonly hasGap: boolean;
  readonly hasMore: boolean;
  readonly total: number;
  readonly statuses: readonly RequestCountInterface[];
  readonly missingPages: readonly RequestCountInterface[];
  readonly aiCrawlers: readonly RequestCountInterface[];
}

const readSection = (path: string): string =>
  path.replace(LOCALE_PREFIX_PATTERN, "").split("/")[1] ?? "";

const SITE_SECTIONS = new Set(PAGE_METADATA_REGISTRY.map(({ path }) => readSection(path)));

const isPublishedPath = (path: string): boolean =>
  PUBLISHED_PATH_PATTERN.test(path) && SITE_SECTIONS.has(readSection(path));

const parseLogPage = (output: string): RequestLogPageInterface => {
  const lines = output
    .split("\n")
    .filter((line) => !isEmptyString(line.trim()))
    .map((line) => readRecord(JSON.parse(line), "The log line"));
  const summary = readRecord(
    lines.find((line) => line["type"] === "summary"),
    "The log summary",
  );
  const timeRange = readRecord(summary["timeRange"], "The log period");
  const { hasMore, next } = readRecord(summary["pagination"], "The log pagination");

  return {
    requests: lines
      .filter((line) => line["type"] === "request")
      .map((line) => readRecord(line["data"], "The log entry"))
      .map((entry) => ({
        path: readString(entry["requestPath"]).split(/[?#]/u)[0] ?? "",
        status: isNumber(entry["httpStatus"]) ? entry["httpStatus"] : 0,
        userAgent: readString(entry["clientUserAgent"]).toLowerCase(),
      })),
    start: readRequiredString(timeRange, "start", "The log period"),
    end: readRequiredString(timeRange, "end", "The log period"),
    hasGap: isNotEmptyArray(summary["excludedIntervals"]),
    hasMore: hasMore === true,
    next: isString(next) ? next : null,
  };
};

const countBy = (keys: readonly string[]): RequestCountInterface[] =>
  [...Map.groupBy(keys, (key) => key)]
    .map(([key, matches]) => ({ key, count: matches.length }))
    .toSorted((first, second) => second.count - first.count);

const readLogPage = (next: string | null) =>
  Effect.try({
    try: () =>
      parseLogPage(
        execFileSync(
          "bunx",
          [...LOG_COMMAND, ...(isDefined(next) ? ["--next", next] : FIRST_PAGE_ARGUMENTS)],
          {
            encoding: "utf8",
            maxBuffer: MAXIMUM_OUTPUT_BYTES,
            stdio: ["ignore", "pipe", "ignore"],
          },
        ),
      ),
    catch: () => RequestLogsError.make({ message: "The Vercel request logs could not be read." }),
  });

export const collectRequestLogs = Effect.fnUntraced(function* () {
  const firstPage = yield* readLogPage(null);
  const pages = [firstPage];
  let lastPage = firstPage;

  while (lastPage.hasMore && isDefined(lastPage.next) && pages.length < MAXIMUM_LOG_PAGES) {
    lastPage = yield* readLogPage(lastPage.next);
    pages.push(lastPage);
  }

  const requests = pages.flatMap((page) => page.requests);

  return {
    start: firstPage.start,
    end: firstPage.end,
    hasGap: pages.some((page) => page.hasGap),
    hasMore: lastPage.hasMore,
    total: requests.length,
    statuses: countBy(requests.map(({ status }) => String(status))),
    missingPages: countBy(
      requests
        .filter(({ path, status }) => status === NOT_FOUND_STATUS && isPublishedPath(path))
        .map(({ path }) => path),
    )
      .filter(({ count }) => count >= MISSING_PAGE_MINIMUM_REQUESTS)
      .slice(0, MISSING_PAGE_LIMIT),
    aiCrawlers: countBy(
      requests.flatMap(({ userAgent }) =>
        AI_CRAWLER_USER_AGENTS.filter((crawler) => userAgent.includes(crawler.toLowerCase())),
      ),
    ),
  };
});
