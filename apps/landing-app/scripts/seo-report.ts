import { appendFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { basename, join } from 'node:path';

import * as DateTime from 'effect/DateTime';
import * as Effect from 'effect/Effect';

import { getErrorMessage, isDefined, isNotEmptyString } from '@rnw-community/shared';

import { SITE_ORIGIN } from '../src/@generic/constant/site-origin.constant.ts';

import { collectBing } from './utils/bing-webmaster.util.ts';
import { collectCoreWebVitals } from './utils/core-web-vitals.util.ts';
import { buildDateRange, shiftDate, toIsoDay } from './utils/report-date.util.ts';
import { runHttpScript } from './utils/run-http-script.util.ts';
import { SERVICE_ACCOUNT_ENVIRONMENT_VARIABLE, collectSearchConsole } from './utils/search-console.util.ts';
import { buildMarkdown } from './utils/seo-markdown.util.ts';

import type { SeoReportInterface } from './utils/seo-markdown.util.ts';

const CRUX_API_KEY_ENVIRONMENT_VARIABLE = 'CRUX_API_KEY';
const BING_API_KEY_ENVIRONMENT_VARIABLE = 'BING_WEBMASTER_API_KEY';
const STEP_SUMMARY_ENVIRONMENT_VARIABLE = 'GITHUB_STEP_SUMMARY';
const OUTPUT_ENVIRONMENT_VARIABLE = 'GITHUB_OUTPUT';
const REGRESSION_RATIO = 0.7;
const REGRESSION_MINIMUM_PREVIOUS_CLICKS = 20;

const DATA_LAG_DAYS = 3;
const REPORT_DIRECTORY = join(__dirname, '..', '..', '..', 'reports', 'seo');

const log = (message: string): void => {
    console.log(`[seo-report] ${message}`);
};

const publishMarkdown = (markdown: string): void => {
    const summaryPath = process.env[STEP_SUMMARY_ENVIRONMENT_VARIABLE];

    if (isNotEmptyString(summaryPath)) {
        appendFileSync(summaryPath, markdown);
        log(`Appended the report to ${STEP_SUMMARY_ENVIRONMENT_VARIABLE}.`);
    } else {
        console.log(markdown);
    }
};

const publishRegression = (report: SeoReportInterface, reportPath: string): void => {
    const outputPath = process.env[OUTPUT_ENVIRONMENT_VARIABLE];

    if (!isNotEmptyString(outputPath)) {
        return;
    }

    const { current, previous } = report.searchConsole ?? {};
    const regressed =
        isDefined(current) &&
        isDefined(previous) &&
        previous.totals.clicks >= REGRESSION_MINIMUM_PREVIOUS_CLICKS &&
        (current.totals.clicks < previous.totals.clicks * REGRESSION_RATIO ||
            current.totals.impressions < previous.totals.impressions * REGRESSION_RATIO);

    appendFileSync(outputPath, `regressed=${String(regressed)}\nreport_path=${join('reports', 'seo', basename(reportPath))}\n`);
};

const writeReport = (report: SeoReportInterface): string => {
    const reportPath = join(REPORT_DIRECTORY, `${toIsoDay(new Date(report.generatedAt))}.json`);

    mkdirSync(REPORT_DIRECTORY, { recursive: true });
    writeFileSync(reportPath, `${JSON.stringify(report, null, 4)}\n`);

    return reportPath;
};

const serviceAccountKey = process.env[SERVICE_ACCOUNT_ENVIRONMENT_VARIABLE];
const cruxApiKey = process.env[CRUX_API_KEY_ENVIRONMENT_VARIABLE];
const bingApiKey = process.env[BING_API_KEY_ENVIRONMENT_VARIABLE];

const generateReport = Effect.gen(function* () {
    if (!isNotEmptyString(serviceAccountKey)) {
        log(
            `${SERVICE_ACCOUNT_ENVIRONMENT_VARIABLE} is not set, skipping the Search Console section. See apps/landing-app/docs/indexing.md.`
        );
    }

    if (!isNotEmptyString(cruxApiKey)) {
        log(
            `${CRUX_API_KEY_ENVIRONMENT_VARIABLE} is not set, skipping the Core Web Vitals section. See apps/landing-app/docs/indexing.md.`
        );
    }

    if (!isNotEmptyString(bingApiKey)) {
        log(`${BING_API_KEY_ENVIRONMENT_VARIABLE} is not set, skipping the Bing section. See apps/landing-app/docs/indexing.md.`);
    }

    if (!isNotEmptyString(serviceAccountKey) && !isNotEmptyString(cruxApiKey) && !isNotEmptyString(bingApiKey)) {
        log('No report secrets are available, so nothing was written. This is expected for forks, contributors and local runs.');

        return;
    }

    const now = yield* DateTime.nowAsDate;
    const currentRange = buildDateRange(shiftDate(now, -DATA_LAG_DAYS));
    const previousRange = buildDateRange(shiftDate(DateTime.toDateUtc(DateTime.makeUnsafe(currentRange.start)), -1));
    const report: SeoReportInterface = {
        generatedAt: now.toISOString(),
        origin: SITE_ORIGIN,
        searchConsole: isNotEmptyString(serviceAccountKey)
            ? yield* collectSearchConsole(serviceAccountKey, currentRange, previousRange)
            : null,
        coreWebVitals: isNotEmptyString(cruxApiKey) ? yield* collectCoreWebVitals(cruxApiKey) : null,
        bing: isNotEmptyString(bingApiKey) ? yield* collectBing(bingApiKey, currentRange, previousRange) : 'not configured'
    };
    const reportPath = writeReport(report);

    log(`Wrote ${reportPath}`);
    publishMarkdown(buildMarkdown(report, reportPath));
    publishRegression(report, reportPath);
});

const handleReportError = (error: unknown): void => {
    console.error(`[seo-report] ${getErrorMessage(error)}`);
    process.exitCode = 1;
};

await runHttpScript(generateReport, handleReportError);
