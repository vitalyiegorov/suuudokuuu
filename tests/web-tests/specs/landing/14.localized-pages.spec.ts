import { expect, test } from '@playwright/test';
import { SITE_ORIGIN } from '@suuudokuuu/landing-app/src/@generic/constant/site-origin.constant';
import { easySudokuPageMetadata } from '@suuudokuuu/landing-app/src/difficulty/metadata/easy-sudoku-page.metadata';

import { fetchPageHtml } from '../../src/website/util/fetch-page-html.util.ts';

const arabicEasyPath = '/ar/sudoku/easy';
const spanishEasyPath = '/es/sudoku/easy';

test('serves translated chat actions and the plugin link label in the Spanish home HTML', async ({ request }) => {
    const html = await fetchPageHtml(request, '/es');

    expect(html).toContain('>Juega en ChatGPT</a>');
    expect(html).toContain('>Configura en Claude</a>');
    expect(html).toContain('>Añade primero el plugin</a>');
});

test('serves a right-to-left tier page with its own canonical, title and localized sibling links', async ({ request }) => {
    const html = await fetchPageHtml(request, arabicEasyPath);

    expect(html).toContain('<html dir="rtl" lang="ar">');
    expect(html).toContain(`<h1>${easySudokuPageMetadata.translations?.ar?.headline}</h1>`);
    expect(html).toContain(`<link rel="canonical" href="${SITE_ORIGIN}${arabicEasyPath}"/>`);
    expect(html).toContain('href="/ar/sudoku/medium"');
});

test('links the localized booklet where one exists and the English booklet elsewhere', async ({ request }) => {
    expect(await fetchPageHtml(request, '/de/printable/hard')).toContain('href="/de/printable/hard.pdf"');
    expect(await fetchPageHtml(request, '/uk/printable/hard')).toContain('href="/uk/printable/hard.pdf"');
    expect(await fetchPageHtml(request, '/hi/printable/hard')).toContain('href="/printable/hard.pdf"');
});

test('opens the live board with its labels in the page language', async ({ page }) => {
    await page.goto(spanishEasyPath);
    await page.getByRole('button', { name: 'Juega este sudoku aquí' }).click();

    await expect(page.getByRole('grid', { name: 'Tablero de sudoku interactivo' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Juega en Fácil en la app completa' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Juega en ChatGPT' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Configura en Claude' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Añade primero el plugin' })).toBeVisible();
});
