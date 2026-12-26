import { expect, test } from '@playwright/test';
import {
    COMFORT_SCALE_CSS_PROPERTY,
    COMFORT_SCALE_STEPS,
    COMFORT_SCALE_STORAGE_KEY
} from '@suuudokuuu/landing-app/src/chrome/constants/comfort-scale.constant';

import { isDefined } from '@rnw-community/shared';

import { fetchPageHtml } from '../../src/utils/fetch-page-html.util.ts';

import type { Page } from '@playwright/test';

const techniquePagePath = '/techniques/x-wing';

const [, , LARGEST_COMFORT_SCALE_STEP] = COMFORT_SCALE_STEPS;

if (!isDefined(LARGEST_COMFORT_SCALE_STEP)) {
    throw new Error('The landing ships no third text-size step');
}

const defaultStepName = 'Default text size';

const largestStepName = 'Largest text size';

const readRootFontSize = async (page: Page): Promise<number> =>
    page.evaluate(() => Number.parseFloat(window.getComputedStyle(document.documentElement).fontSize));

const readBoardCellWidth = async (page: Page): Promise<number> => {
    const box = await page.locator('td.sudoku-cell').first().boundingBox();

    return box?.width ?? 0;
};

test('renders the three text-size steps with the default one pressed', async ({ page }) => {
    await page.goto(techniquePagePath);

    const textSizeGroup = page.getByRole('group', { name: 'Text size' });

    await expect(textSizeGroup.getByRole('button')).toHaveText(COMFORT_SCALE_STEPS.map(step => step.symbol));
    await expect(textSizeGroup.getByRole('button', { name: defaultStepName })).toHaveAttribute('aria-pressed', 'true');
    await expect(textSizeGroup.getByRole('button', { name: largestStepName })).toHaveAttribute('aria-pressed', 'false');
});

test('grows the root type scale and the board with it, and keeps the choice across a reload', async ({ page }) => {
    await page.goto(techniquePagePath);
    await expect(page.locator('td.sudoku-cell').first()).toBeVisible();

    const defaultFontSize = await readRootFontSize(page);
    const defaultCellWidth = await readBoardCellWidth(page);

    await page.getByRole('button', { name: largestStepName }).click();

    const textSizeGroup = page.getByRole('group', { name: 'Text size' });

    await expect(textSizeGroup.getByRole('button', { name: largestStepName })).toHaveAttribute('aria-pressed', 'true');
    await expect(textSizeGroup.getByRole('button', { name: defaultStepName })).toHaveAttribute('aria-pressed', 'false');

    const scaledFontSize = await readRootFontSize(page);

    expect(scaledFontSize).toBeCloseTo(defaultFontSize * LARGEST_COMFORT_SCALE_STEP.scale, 1);
    expect(await readBoardCellWidth(page)).toBeGreaterThan(defaultCellWidth);
    expect(await page.evaluate(key => window.localStorage.getItem(key), COMFORT_SCALE_STORAGE_KEY)).toBe(LARGEST_COMFORT_SCALE_STEP.id);

    await page.reload();

    await expect(textSizeGroup.getByRole('button', { name: largestStepName })).toHaveAttribute('aria-pressed', 'true');
    expect(await readRootFontSize(page)).toBeCloseTo(scaledFontSize, 1);
    expect(await readBoardCellWidth(page)).toBeGreaterThan(defaultCellWidth);
});

test('ships the pre-paint comfort script ahead of the site chrome and exports the default scale', async ({ request }) => {
    const html = await fetchPageHtml(request, techniquePagePath);

    expect(html.indexOf(COMFORT_SCALE_STORAGE_KEY)).toBeLessThan(html.indexOf('<header class="site-header">'));
    expect(html).toContain(`setProperty('${COMFORT_SCALE_CSS_PROPERTY}'`);
    expect(html).not.toContain(`style="${COMFORT_SCALE_CSS_PROPERTY}`);
});

for (const storageMethod of ['getItem', 'setItem']) {
    test(`keeps text-size controls usable when localStorage.${storageMethod} throws SecurityError`, async ({ page }) => {
        const consoleErrors: string[] = [];
        page.on('console', message => {
            if (message.type() === 'error') {
                consoleErrors.push(message.text());
            }
        });
        page.on('pageerror', error => consoleErrors.push(error.message));
        await page.addInitScript(method => {
            Object.defineProperty(Storage.prototype, method, {
                value: () => {
                    throw new DOMException('Storage access denied', 'SecurityError');
                }
            });
        }, storageMethod);
        await page.goto(techniquePagePath);

        const textSizeGroup = page.getByRole('group', { name: 'Text size' });
        const defaultFontSize = await readRootFontSize(page);

        await expect(textSizeGroup.getByRole('button', { name: defaultStepName })).toHaveAttribute('aria-pressed', 'true');
        await textSizeGroup.getByRole('button', { name: largestStepName }).click();
        await expect(textSizeGroup.getByRole('button', { name: largestStepName })).toHaveAttribute('aria-pressed', 'true');
        await expect(textSizeGroup.getByRole('button', { name: defaultStepName })).toHaveAttribute('aria-pressed', 'false');
        expect(await readRootFontSize(page)).toBeCloseTo(defaultFontSize * LARGEST_COMFORT_SCALE_STEP.scale, 1);
        expect(consoleErrors).toEqual([]);
    });
}
