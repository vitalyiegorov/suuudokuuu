import { expect, test } from '@playwright/test';

import { fetchPageHtml } from '../../src/website/util/fetch-page-html.util.ts';
import { readJsonLdSchema } from '../../src/website/util/read-json-ld-schema.util.ts';

import type { APIRequestContext } from '@playwright/test';

const printableHubPath = '/printable';

const printableTierCount = 7;
const nonLatinBookletLocales = ['ar', 'uk'];
const okStatus = 200;
const pdfMagicBytes = '%PDF-';
const pdfMagicByteLength = pdfMagicBytes.length;

const DownloadLinkPattern = /<a class="printable-download__cta[^"]*"[^>]*href="([^"]+\.pdf)"/gu;
const TierLinkPattern = /<h3><a href="(\/printable\/[a-z]+)">/gu;

const expectPdfDocuments = async (request: APIRequestContext, paths: string[]): Promise<void> => {
    const documents = await Promise.all(
        paths.map(async path => {
            const response = await request.get(path);
            const body = await response.body();

            return `${path} ${response.status()} ${body.subarray(0, pdfMagicByteLength).toString('latin1')}`;
        })
    );

    expect(documents).toEqual(paths.map(path => `${path} ${okStatus} ${pdfMagicBytes}`));
};

test('the printable hub lists every booklet and publishes the tier list as structured data', async ({ request }) => {
    const html = await fetchPageHtml(request, printableHubPath);
    const tierPaths = Array.from(html.matchAll(TierLinkPattern), match => match[1]);
    const downloadPaths = Array.from(html.matchAll(DownloadLinkPattern), match => match[1]);

    expect(tierPaths).toHaveLength(printableTierCount);
    expect(downloadPaths.length).toBeGreaterThan(printableTierCount);
    expect(new Set(downloadPaths).size).toBe(downloadPaths.length);
    expect(html).toContain('Solutions included on the last pages');
    expect(readJsonLdSchema(html, 'CollectionPage')).toMatchObject({
        mainEntity: { '@type': 'ItemList', numberOfItems: printableTierCount }
    });
});

test('every booklet link downloads a real PDF document', async ({ request }) => {
    const html = await fetchPageHtml(request, printableHubPath);
    const downloadPaths = Array.from(html.matchAll(DownloadLinkPattern), match => match[1] ?? '');

    await expectPdfDocuments(request, downloadPaths);
});

for (const locale of nonLatinBookletLocales) {
    test(`the ${locale} printable hub serves its own booklet for every tier`, async ({ request }) => {
        const html = await fetchPageHtml(request, `/${locale}${printableHubPath}`);
        const localizedPaths = Array.from(html.matchAll(DownloadLinkPattern), match => match[1] ?? '').filter(path =>
            path.startsWith(`/${locale}/`)
        );

        expect(new Set(localizedPaths).size).toBe(printableTierCount);
        await expectPdfDocuments(request, localizedPaths);
    });
}
