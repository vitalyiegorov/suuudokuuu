import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import * as Effect from "effect/Effect";

import { isNotEmptyString } from "@rnw-community/shared";

import { readRecord } from "./utils/read-json.util.ts";
import { collectRequestLogs } from "./utils/request-logs.util.ts";
import { buildRequestLogMarkdown } from "./utils/seo-markdown.util.ts";

const REPOSITORY_ROOT = join(__dirname, "..", "..", "..");
const summaryPath = process.env["GITHUB_STEP_SUMMARY"];
const reportPath = process.env["REPORT_PATH"];

const publish = (markdown: string): void => {
  console.log(markdown);

  if (isNotEmptyString(summaryPath)) {
    appendFileSync(summaryPath, `\n${markdown}\n`);
  }
};

const requestLogs = await Effect.runPromise(
  collectRequestLogs().pipe(Effect.tapError(({ message }) => Effect.sync(() => publish(message)))),
);

publish(buildRequestLogMarkdown(requestLogs));

if (isNotEmptyString(reportPath)) {
  const snapshotPath = join(REPOSITORY_ROOT, reportPath);
  const snapshot = readRecord(JSON.parse(readFileSync(snapshotPath, "utf8")), "The snapshot");

  writeFileSync(snapshotPath, `${JSON.stringify({ ...snapshot, requestLogs }, null, 4)}\n`);
}
