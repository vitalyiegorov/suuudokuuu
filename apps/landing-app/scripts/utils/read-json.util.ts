import { isDefined, isNotEmptyString, isNumber, isString } from '@rnw-community/shared';

export const isJsonRecord = (value: unknown): value is Record<string, unknown> =>
    isDefined(value) && typeof value === 'object' && !Array.isArray(value);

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

export const readJsonResponse = async (response: Response, label: string): Promise<unknown> => {
    const body = await response.text();

    try {
        return JSON.parse(body);
    } catch {
        throw new Error(`${label} responded ${response.status} with a non-JSON body.`);
    }
};
