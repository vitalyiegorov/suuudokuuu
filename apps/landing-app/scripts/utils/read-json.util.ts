import * as Effect from 'effect/Effect';
import * as Schema from 'effect/Schema';

import { isNotEmptyString, isNumber, isString } from '@rnw-community/shared';

import type * as HttpClientResponse from 'effect/http/HttpClientResponse';

const HTTP_OK = 200;
const HTTP_REDIRECT = 300;

export const isJsonRecord = Schema.is(Schema.Record(Schema.String, Schema.Unknown));

export const isOk = ({ status }: HttpClientResponse.HttpClientResponse): boolean => status >= HTTP_OK && status < HTTP_REDIRECT;

export const readRecord = (value: unknown, label: string): Record<string, unknown> => {
    if (!isJsonRecord(value)) {
        throw new Error(`${label} is not a JSON object.`);
    }

    return value;
};

export const readRequiredString = (source: Record<string, unknown>, key: string, label: string): string => {
    const value = source[key];

    if (!isNotEmptyString(value)) {
        throw new Error(`${label} is missing the "${key}" string field.`);
    }

    return value;
};

export const readString = (value: unknown): string => (isString(value) ? value : '');

export const readNumber = (value: unknown): number => {
    const parsed = isNumber(value) ? value : Number(readString(value));

    return Number.isFinite(parsed) ? parsed : 0;
};

export const readArray = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);

export const readJsonResponse = Effect.fnUntraced(function* (response: HttpClientResponse.HttpClientResponse, label: string) {
    const body = yield* response.text;

    return yield* Schema.decodeEffect(Schema.fromJsonString(Schema.Unknown))(body).pipe(
        Effect.catch(() => Effect.die(new Error(`${label} responded ${response.status} with a non-JSON body.`)))
    );
});
