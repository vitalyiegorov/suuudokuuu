import * as Effect from 'effect/Effect';
import * as HttpBody from 'effect/http/HttpBody';
import * as HttpClient from 'effect/http/HttpClient';

import { isDefined } from '@rnw-community/shared';

import { SITE_ORIGIN } from '../../src/@generic/constant/site-origin.constant.ts';

import { isJsonRecord, isOk, readArray, readJsonResponse, readNumber, readRecord, readString } from './read-json.util.ts';

const CRUX_NO_DATA_STATUS = 404;
const CRUX_ENDPOINT = 'https://chromeuxreport.googleapis.com/v1/records:queryRecord';

const CRUX_METRICS = [
    { key: 'largest_contentful_paint', label: 'LCP (ms)' },
    { key: 'cumulative_layout_shift', label: 'CLS' },
    { key: 'interaction_to_next_paint', label: 'INP (ms)' }
] as const;

interface WebVitalInterface {
    metric: string;
    p75: number;
    good: number;
    needsImprovement: number;
    poor: number;
}

export interface CoreWebVitalsReportInterface {
    origin: string;
    metrics: WebVitalInterface[];
}

const toWebVital = (metrics: Record<string, unknown>, key: string, label: string): WebVitalInterface => {
    const metric = readRecord(metrics[key] ?? {}, `The CrUX ${key} metric`);
    const histogram = readArray(metric['histogram']).filter(isJsonRecord);
    const percentiles = readRecord(metric['percentiles'] ?? {}, `The CrUX ${key} percentiles`);
    const readDensity = (index: number): number => {
        const bucket = histogram.at(index);

        return isDefined(bucket) ? readNumber(bucket['density']) : 0;
    };

    return {
        metric: label,
        p75: readNumber(percentiles['p75']),
        good: readDensity(0),
        needsImprovement: readDensity(1),
        poor: readDensity(2)
    };
};

export const collectCoreWebVitals = Effect.fnUntraced(function* (apiKey: string) {
    const response = yield* HttpClient.post(`${CRUX_ENDPOINT}?key=${encodeURIComponent(apiKey)}`, {
        body: HttpBody.jsonUnsafe({ origin: SITE_ORIGIN })
    });
    if (response.status === CRUX_NO_DATA_STATUS) {
        return null;
    }

    const json = yield* readJsonResponse(response, 'The CrUX API');
    const payload = readRecord(json, 'The CrUX response');

    if (!isOk(response)) {
        const errorDetails = readRecord(payload['error'] ?? {}, 'The CrUX error');

        return yield* Effect.die(new Error(`The CrUX API responded ${response.status}: ${readString(errorDetails['message'])}`));
    }

    const record = readRecord(payload['record'] ?? {}, 'The CrUX record');
    const metrics = readRecord(record['metrics'] ?? {}, 'The CrUX metrics');

    return { origin: SITE_ORIGIN, metrics: CRUX_METRICS.map(({ key, label }) => toWebVital(metrics, key, label)) };
});
