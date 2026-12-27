import { createSign } from 'node:crypto';

import * as Effect from 'effect/Effect';
import * as HttpBody from 'effect/http/HttpBody';
import * as HttpClient from 'effect/http/HttpClient';

import { getErrorMessage, isDefined, isNotEmptyString } from '@rnw-community/shared';

import { DEFAULT_LOCALE } from '../../src/i18n/constant/default-locale.constant.ts';
import { SUPPORTED_LOCALES } from '../../src/i18n/constant/supported-locales.constant.ts';

import {
    isJsonRecord,
    isOk,
    readArray,
    readJsonResponse,
    readNumber,
    readRecord,
    readRequiredString,
    readString
} from './read-json.util.ts';

import type { DateRangeInterface } from './report-date.util.ts';

export const SERVICE_ACCOUNT_ENVIRONMENT_VARIABLE = 'GCP_SA_KEY';
const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';
const GOOGLE_JWT_GRANT_TYPE = 'urn:ietf:params:oauth:grant-type:jwt-bearer';
const SEARCH_CONSOLE_SCOPE = 'https://www.googleapis.com/auth/webmasters.readonly';
const SEARCH_CONSOLE_API_ORIGIN = 'https://www.googleapis.com/webmasters/v3';
const TOKEN_LIFETIME_SECONDS = 3600;
export const TOP_ROW_LIMIT = 20;
const SEARCH_ROW_LIMIT = 1000;
const LOW_CTR_THRESHOLD = 0.04;
const SEARCH_CONSOLE_PROPERTY = 'sc-domain:suuudokuuu.com';

interface ServiceAccountInterface {
    clientEmail: string;
    privateKey: string;
}

export interface SearchTotalsInterface {
    clicks: number;
    impressions: number;
    ctr: number;
    position: number;
}

interface SearchWindowInterface {
    range: DateRangeInterface;
    totals: SearchTotalsInterface;
}

export interface SearchRowInterface extends SearchTotalsInterface {
    key: string;
}

interface SitemapStatusInterface {
    path: string;
    lastSubmitted: string;
    lastDownloaded: string;
    isPending: boolean;
    warnings: number;
    errors: number;
    submitted: number;
    indexed: number;
}

export interface SearchConsoleReportInterface {
    property: string;
    current: SearchWindowInterface;
    previous: SearchWindowInterface;
    topQueries: SearchRowInterface[];
    topPages: SearchRowInterface[];
    readonly strikingDistanceQueries: SearchRowInterface[];
    readonly lowCtrPages: SearchRowInterface[];
    readonly byLocale: SearchRowInterface[];
    readonly bySection: SearchRowInterface[];
    readonly countries: SearchRowInterface[];
    readonly devices: SearchRowInterface[];
    sitemaps: SitemapStatusInterface[];
}

const toBase64Url = (value: string): string => Buffer.from(value).toString('base64url');

const parseServiceAccount = (rawKey: string): ServiceAccountInterface => {
    let parsed: unknown;

    try {
        parsed = JSON.parse(rawKey);
    } catch {
        throw new Error(
            `${SERVICE_ACCOUNT_ENVIRONMENT_VARIABLE} is not valid JSON. Store the whole service-account key file as the secret.`
        );
    }

    const record = readRecord(parsed, SERVICE_ACCOUNT_ENVIRONMENT_VARIABLE);

    return {
        clientEmail: readRequiredString(record, 'client_email', SERVICE_ACCOUNT_ENVIRONMENT_VARIABLE),
        privateKey: readRequiredString(record, 'private_key', SERVICE_ACCOUNT_ENVIRONMENT_VARIABLE).replaceAll('\\n', '\n')
    };
};

const signServiceAccountJwt = ({ clientEmail, privateKey }: ServiceAccountInterface): string => {
    const issuedAt = Math.floor(Date.now() / 1000);
    const header = toBase64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const claims = toBase64Url(
        JSON.stringify({
            iss: clientEmail,
            scope: SEARCH_CONSOLE_SCOPE,
            aud: GOOGLE_TOKEN_ENDPOINT,
            iat: issuedAt,
            exp: issuedAt + TOKEN_LIFETIME_SECONDS
        })
    );
    const signer = createSign('RSA-SHA256');

    signer.update(`${header}.${claims}`);
    signer.end();

    try {
        return `${header}.${claims}.${signer.sign(privateKey).toString('base64url')}`;
    } catch (error) {
        throw new Error(`${SERVICE_ACCOUNT_ENVIRONMENT_VARIABLE} does not hold a usable RSA private key: ${getErrorMessage(error)}`, {
            cause: error
        });
    }
};

const requestAccessToken = Effect.fnUntraced(function* (serviceAccount: ServiceAccountInterface) {
    const response = yield* HttpClient.post(GOOGLE_TOKEN_ENDPOINT, {
        body: HttpBody.urlParams({ grant_type: GOOGLE_JWT_GRANT_TYPE, assertion: signServiceAccountJwt(serviceAccount) })
    });
    const json = yield* readJsonResponse(response, 'The Google token endpoint');
    const payload = readRecord(json, 'The Google token response');

    if (!isOk(response)) {
        const description = readString(payload['error_description']);
        const reason = isNotEmptyString(description) ? description : readString(payload['error']);

        return yield* Effect.die(new Error(`The Google token endpoint responded ${response.status}: ${reason}`));
    }

    return readRequiredString(payload, 'access_token', 'The Google token response');
});

const requestSearchConsole = Effect.fnUntraced(function* (accessToken: string, path: string, body?: Record<string, unknown>) {
    const url = `${SEARCH_CONSOLE_API_ORIGIN}/sites/${encodeURIComponent(SEARCH_CONSOLE_PROPERTY)}${path}`;
    const headers = { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' };
    const response = yield* isDefined(body)
        ? HttpClient.post(url, { headers, body: HttpBody.jsonUnsafe(body) })
        : HttpClient.get(url, { headers });
    const json = yield* readJsonResponse(response, `Search Console ${path}`);
    const payload = readRecord(json, `The Search Console ${path} response`);

    if (!isOk(response)) {
        const errorDetails = readRecord(payload['error'] ?? {}, `The Search Console ${path} error`);

        return yield* Effect.die(
            new Error(
                `Search Console ${path} responded ${response.status}: ${readString(errorDetails['message'])}. Confirm the service account has access to ${SEARCH_CONSOLE_PROPERTY}.`
            )
        );
    }

    return payload;
});

const toSearchTotals = (row: Record<string, unknown>): SearchTotalsInterface => ({
    clicks: readNumber(row['clicks']),
    impressions: readNumber(row['impressions']),
    ctr: readNumber(row['ctr']),
    position: readNumber(row['position'])
});

const querySearchTotals = Effect.fnUntraced(function* (accessToken: string, range: DateRangeInterface) {
    const payload = yield* requestSearchConsole(accessToken, '/searchAnalytics/query', { startDate: range.start, endDate: range.end });
    const [firstRow] = readArray(payload['rows']);

    return { range, totals: toSearchTotals(isJsonRecord(firstRow) ? firstRow : {}) };
});

const querySearchRows = Effect.fnUntraced(function* (accessToken: string, range: DateRangeInterface, dimension: string) {
    const payload = yield* requestSearchConsole(accessToken, '/searchAnalytics/query', {
        startDate: range.start,
        endDate: range.end,
        dimensions: [dimension],
        rowLimit: SEARCH_ROW_LIMIT
    });

    return readArray(payload['rows'])
        .filter(isJsonRecord)
        .map(row => ({ key: readString(readArray(row['keys'])[0]), ...toSearchTotals(row) }));
});

const querySitemaps = Effect.fnUntraced(function* (accessToken: string) {
    const payload = yield* requestSearchConsole(accessToken, '/sitemaps');

    return readArray(payload['sitemap'])
        .filter(isJsonRecord)
        .map(entry => {
            const contents = readArray(entry['contents']).filter(isJsonRecord);

            return {
                path: readString(entry['path']),
                lastSubmitted: readString(entry['lastSubmitted']),
                lastDownloaded: readString(entry['lastDownloaded']),
                isPending: entry['isPending'] === true,
                warnings: readNumber(entry['warnings']),
                errors: readNumber(entry['errors']),
                submitted: contents.reduce((total, content) => total + readNumber(content['submitted']), 0),
                indexed: contents.reduce((total, content) => total + readNumber(content['indexed']), 0)
            };
        });
});

const findStrikingDistanceQueries = (rows: SearchRowInterface[]): SearchRowInterface[] => {
    const matches = rows.filter(row => row.position >= 4 && row.position <= 20 && row.impressions >= 10);

    matches.sort((first, second) => second.impressions - first.impressions);

    return matches.slice(0, TOP_ROW_LIMIT);
};

const findLowCtrPages = (rows: SearchRowInterface[]): SearchRowInterface[] => {
    const matches = rows.filter(row => row.position <= 10 && row.ctr < LOW_CTR_THRESHOLD && row.impressions >= 50);

    matches.sort((first, second) => second.impressions - first.impressions);

    return matches.slice(0, TOP_ROW_LIMIT);
};

const readPageGroups = (page: string): { readonly locale: string; readonly section: string } => {
    const segments = new URL(page).pathname.split('/').filter(isNotEmptyString);
    const locale = SUPPORTED_LOCALES.find(supported => supported.toLowerCase() === segments[0]?.toLowerCase());

    return { locale: locale ?? DEFAULT_LOCALE, section: segments[isDefined(locale) ? 1 : 0] ?? 'home' };
};

const aggregatePages = (rows: SearchRowInterface[], dimension: 'locale' | 'section'): SearchRowInterface[] => {
    const groups = new Map<string, SearchTotalsInterface>();

    for (const row of rows) {
        const key = readPageGroups(row.key)[dimension];
        const previous = groups.get(key);

        groups.set(key, {
            clicks: (previous?.clicks ?? 0) + row.clicks,
            impressions: (previous?.impressions ?? 0) + row.impressions,
            ctr: 0,
            position: (previous?.position ?? 0) + row.position * row.impressions
        });
    }

    const aggregatedRows = [...groups].map(([key, totals]) => ({
        ...totals,
        key,
        ctr: totals.impressions === 0 ? 0 : totals.clicks / totals.impressions,
        position: totals.impressions === 0 ? 0 : totals.position / totals.impressions
    }));

    aggregatedRows.sort((first, second) => second.impressions - first.impressions);

    return aggregatedRows;
};

export const collectSearchConsole = Effect.fnUntraced(function* (
    rawKey: string,
    currentRange: DateRangeInterface,
    previousRange: DateRangeInterface
) {
    const accessToken = yield* requestAccessToken(parseServiceAccount(rawKey));
    const queries = yield* querySearchRows(accessToken, currentRange, 'query');
    const pages = yield* querySearchRows(accessToken, currentRange, 'page');

    return {
        property: SEARCH_CONSOLE_PROPERTY,
        current: yield* querySearchTotals(accessToken, currentRange),
        previous: yield* querySearchTotals(accessToken, previousRange),
        topQueries: queries.slice(0, TOP_ROW_LIMIT),
        topPages: pages.slice(0, TOP_ROW_LIMIT),
        strikingDistanceQueries: findStrikingDistanceQueries(queries),
        lowCtrPages: findLowCtrPages(pages),
        byLocale: aggregatePages(pages, 'locale'),
        bySection: aggregatePages(pages, 'section'),
        countries: (yield* querySearchRows(accessToken, currentRange, 'country')).slice(0, TOP_ROW_LIMIT),
        devices: yield* querySearchRows(accessToken, currentRange, 'device'),
        sitemaps: yield* querySitemaps(accessToken)
    };
});
