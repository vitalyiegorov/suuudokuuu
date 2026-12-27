import * as Effect from 'effect/Effect';
import * as HttpClient from 'effect/http/HttpClient';

import { isDefined, isNumber, isString } from '@rnw-community/shared';

import { isOk, readJsonResponse, readRecord, readRequiredString } from './read-json.util.ts';
import { toIsoDay } from './report-date.util.ts';
import { TOP_ROW_LIMIT } from './search-console.util.ts';

import type { DateRangeInterface } from './report-date.util.ts';
import type { SearchRowInterface, SearchTotalsInterface } from './search-console.util.ts';

const BING_API_ORIGIN = 'https://ssl.bing.com/webmaster/api.svc/json';
export const BING_SITE_URL = 'https://suuudokuuu.com/';
const BING_DATE_PATTERN = /^\/Date\((?<milliseconds>\d+)(?:[+-]\d{4})?\)\/$/u;

interface BingRowInterface {
    readonly source: Record<string, unknown>;
    readonly day: string;
    readonly clicks: number;
    readonly impressions: number;
}

export interface BingReportInterface {
    readonly current: Pick<SearchTotalsInterface, 'clicks' | 'impressions' | 'ctr'>;
    readonly previous: Pick<SearchTotalsInterface, 'clicks' | 'impressions' | 'ctr'>;
    readonly currentRange: DateRangeInterface;
    readonly previousRange: DateRangeInterface;
    readonly topQueries: SearchRowInterface[];
}

const readRequiredNumber = (source: Record<string, unknown>, key: string): number => {
    const value = source[key];

    if (!isNumber(value)) {
        throw new Error(`The Bing row is missing the "${key}" number field.`);
    }

    return value;
};

const toBingRow = (value: unknown): BingRowInterface => {
    const source = readRecord(value, 'The Bing row');
    const milliseconds = BING_DATE_PATTERN.exec(readRequiredString(source, 'Date', 'The Bing row'))?.groups?.['milliseconds'];

    if (!isDefined(milliseconds)) {
        throw new Error('The Bing row has an unknown date format.');
    }

    return {
        source,
        day: toIsoDay(new Date(Number(milliseconds))),
        clicks: readRequiredNumber(source, 'Clicks'),
        impressions: readRequiredNumber(source, 'Impressions')
    };
};

const requestBingRows = Effect.fnUntraced(function* (apiKey: string, method: string) {
    const response = yield* HttpClient.get(`${BING_API_ORIGIN}/${method}`, { urlParams: { apikey: apiKey, siteUrl: BING_SITE_URL } });

    if (!isOk(response)) {
        return `unavailable (HTTP ${response.status})`;
    }

    const json = yield* readJsonResponse(response, `Bing ${method}`);
    const rows = readRecord(json, `The Bing ${method} response`)['d'];

    return Array.isArray(rows) ? rows.map(toBingRow) : 'unavailable (unexpected response)';
});

const isWithinRange = ({ day }: BingRowInterface, { start, end }: DateRangeInterface): boolean => day >= start && day <= end;

const sumBingTotals = (rows: BingRowInterface[]): BingReportInterface['current'] => {
    const clicks = rows.reduce((total, row) => total + row.clicks, 0);
    const impressions = rows.reduce((total, row) => total + row.impressions, 0);

    return { clicks, impressions, ctr: impressions === 0 ? 0 : clicks / impressions };
};

const aggregateBingQueries = (rows: BingRowInterface[]): SearchRowInterface[] => {
    const queries = [...Map.groupBy(rows, row => readRequiredString(row.source, 'Query', 'The Bing row'))].map(([key, queryRows]) => {
        const totals = sumBingTotals(queryRows);
        const weightedPosition = queryRows.reduce(
            (total, row) => total + readRequiredNumber(row.source, 'AvgImpressionPosition') * row.impressions,
            0
        );

        return { key, ...totals, position: totals.impressions === 0 ? 0 : weightedPosition / totals.impressions };
    });

    queries.sort((first, second) => second.clicks - first.clicks || second.impressions - first.impressions);

    return queries.slice(0, TOP_ROW_LIMIT);
};

export const collectBing = Effect.fnUntraced(
    function* (apiKey: string, currentRange: DateRangeInterface, previousRange: DateRangeInterface) {
        const traffic = yield* requestBingRows(apiKey, 'GetRankAndTrafficStats');

        if (isString(traffic)) {
            return traffic;
        }

        const queries = yield* requestBingRows(apiKey, 'GetQueryStats');

        if (isString(queries)) {
            return queries;
        }

        return {
            current: sumBingTotals(traffic.filter(row => isWithinRange(row, currentRange))),
            previous: sumBingTotals(traffic.filter(row => isWithinRange(row, previousRange))),
            currentRange,
            previousRange,
            topQueries: aggregateBingQueries(queries.filter(row => isWithinRange(row, currentRange)))
        };
    },
    Effect.catchCause(() => Effect.succeed('unavailable (request failed or unexpected response)'))
);
