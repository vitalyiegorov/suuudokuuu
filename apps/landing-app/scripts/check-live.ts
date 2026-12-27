import * as Cause from "effect/Cause";
import * as Console from "effect/Console";
import * as Effect from "effect/Effect";
import * as FetchHttpClient from "effect/http/FetchHttpClient";
import * as HttpClient from "effect/http/HttpClient";
import * as Schedule from "effect/Schedule";

import { getErrorMessage } from "@rnw-community/shared";

import { SITE_ORIGIN } from "../src/@generic/constant/site-origin.constant.ts";

import { handleGeneratorError } from "./utils/handle-generator-error.util.ts";
import { readCanonical } from "./utils/read-canonical.util.ts";
import { runHttpScript, unwrapHttpError } from "./utils/run-http-script.util.ts";

const HTTP_OK = 200;
const CONCURRENCY = 8;
const REQUEST_TIMEOUT_MS = 15_000;
const RETRY_DELAY_MS = 5000;
const ROOT_FILE_PATHS = ["/robots.txt", "/llms.txt"];

const SitemapLocationPattern = /<loc>([^<]+)<\/loc>/gu;

const RobotsMetaPattern = /<meta\s[^>]*name=["']robots["'][^>]*>/giu;

const NoindexPattern = /noindex/iu;

const originFlagIndex = process.argv.indexOf("--origin");
const fetchOrigin =
  originFlagIndex === -1 ? SITE_ORIGIN : new URL(process.argv[originFlagIndex + 1] ?? "").origin;

const fetchLive = Effect.fnUntraced(
  function* (url: string) {
    const { pathname, search } = new URL(url);
    const client = yield* HttpClient.HttpClient;
    const response = yield* HttpClient.withScope(client).get(
      new URL(`${pathname}${search}`, fetchOrigin).href,
    );
    const body = response.status === HTTP_OK ? yield* response.text : "";

    return { status: response.status, body };
  },
  Effect.scoped,
  Effect.timeoutOrElse({
    duration: REQUEST_TIMEOUT_MS,
    orElse: () => Effect.die(new DOMException("The operation timed out.", "TimeoutError")),
  }),
);

const inspectPage = (url: string, markup: string): string[] => {
  const canonical = readCanonical(markup);

  return [
    ...(canonical === new URL(url).href
      ? []
      : [`${url} declares canonical ${canonical ?? "none"}`]),
    ...((markup.match(RobotsMetaPattern) ?? []).some((tag) => NoindexPattern.test(tag))
      ? [`${url} carries a noindex robots meta`]
      : []),
  ];
};

const inspectLive = (url: string, inspectBody: (body: string) => string[]) =>
  fetchLive(url).pipe(
    Effect.map(({ status, body }) =>
      status === HTTP_OK ? inspectBody(body) : [`${url} answered ${status}`],
    ),
    Effect.catchCause((cause) =>
      Effect.succeed([`${url} failed: ${getErrorMessage(unwrapHttpError(Cause.squash(cause)))}`]),
    ),
    Effect.repeat({
      times: 1,
      schedule: Schedule.spaced(RETRY_DELAY_MS),
      while: (problems) => problems.length > 0,
    }),
  );

const checkLiveSite = Effect.gen(function* () {
  const sitemap = yield* fetchLive(`${SITE_ORIGIN}/sitemap.xml`);

  if (sitemap.status !== HTTP_OK) {
    return yield* Effect.die(new Error(`${fetchOrigin}/sitemap.xml answered ${sitemap.status}`));
  }

  const locations = Array.from(
    sitemap.body.matchAll(SitemapLocationPattern),
    ([, location = ""]) => location,
  );
  const results = yield* Effect.all(
    [
      ...ROOT_FILE_PATHS.map((path) => inspectLive(`${SITE_ORIGIN}${path}`, () => [])),
      ...locations.map((url) => inspectLive(url, (markup) => inspectPage(url, markup))),
    ],
    { concurrency: CONCURRENCY },
  );
  const problems = results.flat();

  if (problems.length > 0) {
    return yield* Effect.die(new Error(problems.join("\n")));
  }

  return yield* Console.log(`${locations.length} sitemap URLs live with matching canonicals`);
});

await runHttpScript(
  checkLiveSite.pipe(Effect.provideService(FetchHttpClient.RequestInit, { redirect: "manual" })),
  handleGeneratorError,
);
