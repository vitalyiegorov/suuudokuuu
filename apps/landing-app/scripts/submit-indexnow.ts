import * as Console from 'effect/Console';
import * as Effect from 'effect/Effect';
import * as FetchHttpClient from 'effect/http/FetchHttpClient';
import * as HttpBody from 'effect/http/HttpBody';
import * as HttpClient from 'effect/http/HttpClient';
import * as HttpClientResponse from 'effect/http/HttpClientResponse';
import * as Option from 'effect/Option';

import { getErrorMessage, isEmptyArray, isNotEmptyArray, isNotEmptyString } from '@rnw-community/shared';

import { buildDailyPuzzlePageMetadata } from '../src/app/(en)/daily-sudoku/[date]/metadata.ts';
import { buildDailyArchivePageMetadata } from '../src/app/(en)/daily-sudoku/archive/[month]/metadata.ts';
import { dailySudokuPageMetadata } from '../src/app/(en)/daily-sudoku/metadata.ts';
import { DAILY_BUILD_DATE, DAILY_MONTH_KEY_LENGTH } from '../src/daily/constants/daily-archive.constant.ts';
import { INDEXNOW_ENDPOINT, INDEXNOW_KEY_ENVIRONMENT_VARIABLE } from '../src/indexing/constants/indexnow.constant.ts';
import { buildIndexablePages } from '../src/indexing/utils/build-indexable-pages.util.ts';
import { buildIndexNowKeyFileName } from '../src/indexing/utils/build-indexnow-key-file-name.util.ts';
import { resolveIndexNowKey } from '../src/indexing/utils/resolve-indexnow-key.util.ts';
import { SITE_ORIGIN } from '../src/seo/constants/site.constant.ts';

import { runHttpScript } from './utils/run-http-script.util.ts';

const HTTP_OK = 200;
const HTTP_ACCEPTED = 202;
const ACCEPTED_STATUS_CODES = new Set([HTTP_OK, HTTP_ACCEPTED]);
const MILLISECONDS_PER_DAY = 86_400_000;
const RECENT_UPDATE_WINDOW_DAYS = 30;

const DAILY_CHANGED_PATHS = new Set([
    dailySudokuPageMetadata.path,
    buildDailyPuzzlePageMetadata(DAILY_BUILD_DATE).path,
    buildDailyArchivePageMetadata(DAILY_BUILD_DATE.slice(0, DAILY_MONTH_KEY_LENGTH)).path
]);

const isDryRun = process.argv.includes('--dry-run');
const isDailyRun = process.argv.includes('--daily');
const isRecentRun = process.argv.includes('--recent');
const recentUpdateThreshold = Date.now() - RECENT_UPDATE_WINDOW_DAYS * MILLISECONDS_PER_DAY;
const { host } = new URL(SITE_ORIGIN);
const indexablePages = buildIndexablePages();
const getSubmittedPages = () => {
    if (isDailyRun) {
        return indexablePages.filter(({ pageMetadata }) => DAILY_CHANGED_PATHS.has(pageMetadata.path));
    }

    if (isRecentRun) {
        return indexablePages.filter(({ pageMetadata }) => Date.parse(pageMetadata.updatedAt) >= recentUpdateThreshold);
    }

    return indexablePages;
};
const submittedPages = getSubmittedPages();
const urlList = submittedPages.map(({ url }) => url);
const foreignUrls = urlList.filter(url => new URL(url).host !== host);

if (isNotEmptyArray(foreignUrls)) {
    throw new Error(`Refusing to submit URLs that do not belong to ${host}: ${foreignUrls.join(', ')}`);
}

const handleSubmitError = (error: unknown): void => {
    console.error(`IndexNow submission failed: ${getErrorMessage(error)}`);
    process.exitCode = 1;
};

const submitToIndexNow = Effect.fnUntraced(function* (key: string) {
    const keyLocation = `${SITE_ORIGIN}/${buildIndexNowKeyFileName(key)}`;

    const keyResponse = yield* HttpClient.get(keyLocation).pipe(Effect.provideService(FetchHttpClient.RequestInit, { cache: 'no-store' }));
    const body = yield* keyResponse.text;

    if (keyResponse.status !== HTTP_OK) {
        return yield* Effect.die(
            new Error(
                `${keyLocation} answered ${keyResponse.status}, so IndexNow cannot verify the key. Check that the deployed export contains it.`
            )
        );
    }

    if (body.trim() !== key) {
        return yield* Effect.die(
            new Error(
                `${keyLocation} is served as ${keyResponse.headers['content-type'] ?? 'unknown content'} but its ${body.length} characters are not the key.`
            )
        );
    }

    const response = yield* HttpClient.post(INDEXNOW_ENDPOINT, {
        body: HttpBody.jsonUnsafe({ host, key, keyLocation, urlList }, 'application/json; charset=utf-8')
    });

    if (!ACCEPTED_STATUS_CODES.has(response.status)) {
        return yield* Effect.die(
            new Error(
                `IndexNow responded ${response.status} ${Option.getOrThrow(HttpClientResponse.toWeb(response)).statusText}. Recheck ${keyLocation}, the host and the URL ownership before retrying.`
            )
        );
    }

    return yield* Console.log(`Submitted ${urlList.length} sitemap-derived URLs for ${host} to IndexNow (${response.status}).`);
});

if (isDryRun) {
    console.log(urlList.join('\n'));
    console.log(`${urlList.length} sitemap-derived URLs for ${host}`);
} else if (isEmptyArray(urlList)) {
    console.log(`No page was updated in the last ${RECENT_UPDATE_WINDOW_DAYS} days, skipping IndexNow submission.`);
} else {
    const indexNowKey = resolveIndexNowKey();

    if (isNotEmptyString(indexNowKey)) {
        await runHttpScript(submitToIndexNow(indexNowKey), handleSubmitError);
    } else {
        console.log(
            `${INDEXNOW_KEY_ENVIRONMENT_VARIABLE} is not set, skipping IndexNow submission. This is expected for forks, contributors and preview builds; see apps/landing-app/docs/indexing.md.`
        );
    }
}
