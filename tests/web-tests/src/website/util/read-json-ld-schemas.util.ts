import { JsonLdScriptPattern } from '../constant/json-ld-script-pattern.constant.ts';

export const readJsonLdSchemas = (html: string): unknown[] =>
    Array.from(html.matchAll(JsonLdScriptPattern), match => {
        const schema: unknown = JSON.parse(match[1] ?? '');

        return schema;
    });
