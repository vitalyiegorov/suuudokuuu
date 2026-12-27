import { expect, test } from '@playwright/test';
import { DAILY_BUILD_DATE, SITE_ORIGIN } from '@suuudokuuu/landing-app/site';

import { isRecord, isString } from '@rnw-community/shared';

import { JsonLdScriptPattern } from '../../src/website/constant/json-ld-script-pattern.constant.ts';
import { fetchPageHtml } from '../../src/website/util/fetch-page-html.util.ts';
import { readJsonLdSchema } from '../../src/website/util/read-json-ld-schema.util.ts';

const pagePaths = [
    '/',
    '/de',
    '/techniques/x-wing',
    '/guides/sudoku-difficulty-rating',
    '/sudoku/hard',
    '/sudoku-in-chatgpt-and-claude',
    '/about',
    `/daily-sudoku/${DAILY_BUILD_DATE}`,
    '/hardest-sudoku-puzzles'
];

const readJsonLdSchemas = (html: string): unknown[] =>
    Array.from(html.matchAll(JsonLdScriptPattern), match => {
        const schema: unknown = JSON.parse(match[1] ?? '');

        return schema;
    });

const collectNodes = (value: unknown): Record<string, unknown>[] => {
    if (Array.isArray(value)) {
        return value.flatMap(collectNodes);
    }
    if (!isRecord(value)) {
        return [];
    }

    return [value, ...Object.values(value).flatMap(collectNodes)];
};

for (const path of pagePaths) {
    test(`keeps JSON-LD identities consistent on ${path}`, async ({ request }) => {
        const nodes = collectNodes(readJsonLdSchemas(await fetchPageHtml(request, path)));
        const identifiedNodes = new Map<string, Record<string, unknown>>();

        expect(nodes.length).toBeGreaterThan(0);
        for (const node of nodes) {
            const identifier = node['@id'];

            if (node['@type'] === 'Organization' || node['@type'] === 'Person') {
                expect(identifier).toEqual(expect.any(String));
            }
            if (node['@type'] === 'Organization') {
                expect(identifier).toBe(`${SITE_ORIGIN}/#organization`);
            }
            if (isString(identifier)) {
                expect(node).toEqual(identifiedNodes.get(identifier) ?? node);
                identifiedNodes.set(identifier, node);
            }
        }
    });
}

test('dates the daily Article to its puzzle date', async ({ request }) => {
    const html = await fetchPageHtml(request, `/daily-sudoku/${DAILY_BUILD_DATE}`);

    expect(readJsonLdSchema(html, 'Article')).toMatchObject({ datePublished: `${DAILY_BUILD_DATE}T00:00:00.000Z` });
});

test('exports the chat setup links, how-to steps and FAQs', async ({ request }) => {
    const html = await fetchPageHtml(request, '/sudoku-in-chatgpt-and-claude');

    expect(html).toContain('id="chatgpt"');
    expect(html).toContain('id="claude"');
    expect(html).toContain('href="/sudoku-in-chatgpt-and-claude#claude">Set up in Claude</a>');
    expect(readJsonLdSchema(html, 'HowTo')).toMatchObject({
        step: [
            { name: 'Connect Suuudokuuu' },
            { name: 'Choose a puzzle' },
            { name: 'Play in the conversation', text: 'Fill cells and take notes on the board. Ask for a logical hint when you get stuck.' }
        ]
    });
    expect(readJsonLdSchema(html, 'FAQPage')).not.toBeNull();
});
