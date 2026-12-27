import { expect, test, type Locator, type Page } from '@playwright/test';

import { fetchPageHtml } from '../../src/website/util/fetch-page-html.util.ts';

const sceneHeadings = [
    { scene: 'CUBE', heading: 'Nine by nine. One answer.' },
    { scene: 'BOARD', heading: 'Nine digits. One rule.' },
    { scene: 'HINT', heading: 'Stuck? See why.' },
    { scene: 'LEVELS', heading: 'Seven levels' },
    { scene: 'DUSK', heading: 'No ads. No account. No tracking.' }
];

const DRAW_MARK = 'story-draw';
const COUNTED_FRAMES = 20;
const DRAWS_PER_FRAME = 2;
const TARGET_TILE = { x: 242, y: 154 };

const story = (page: Page): Locator => page.locator('.story');

const scrollToScene = (page: Page, scene: string): Promise<void> =>
    expect(async () => {
        const current = await story(page).getAttribute('data-words');

        if (current !== scene) {
            await page.mouse.wheel(0, (page.viewportSize()?.height ?? 0) / 2);
        }

        expect(current).toBe(scene);
    }).toPass();

const countDraws = (page: Page): Promise<number> =>
    page.evaluate(
        ([mark, frames]) =>
            new Promise<number>(resolve => {
                let left = frames;
                const step = (): void => {
                    left -= 1;

                    if (left > 0) {
                        window.requestAnimationFrame(step);
                    } else {
                        resolve(window.performance.getEntriesByName(mark).length / frames);
                    }
                };

                window.performance.clearMarks(mark);
                window.requestAnimationFrame(step);
            }),
        [DRAW_MARK, COUNTED_FRAMES] as const
    );

test('serves the words of every story scene in the static HTML', async ({ request }) => {
    const text = (await fetchPageHtml(request, '/')).replaceAll('<!-- -->', '').replaceAll(/<\/?span[^>]*>/gu, '');

    for (const { heading } of sceneHeadings) {
        expect(text).toContain(heading);
    }
});

test('walks through every scene while the reader scrolls', async ({ page }) => {
    await page.goto('/');
    await page.mouse.move(400, 400);

    for (const { heading, scene } of sceneHeadings) {
        await scrollToScene(page, scene);
        await expect(story(page).getByRole('heading', { name: heading })).toBeInViewport();
    }
});

test('brings a story link into view when the keyboard reaches it', async ({ page }) => {
    await page.goto('/');
    await expect(story(page)).toHaveAttribute('data-words', 'FIELD');
    await page.getByRole('link', { name: 'How the X-Wing works' }).focus();
    await expect(story(page)).toHaveAttribute('data-words', 'HINT');
});

test('tells the story with still pictures when graphics are rendered in software', async ({ page }) => {
    await page.goto('/');
    await scrollToScene(page, 'BOARD');
    await expect(page.locator('.story__canvas canvas')).toHaveCount(0);
    await expect(page.locator('[data-story-scene="BOARD"] .story__still')).toHaveCSS('opacity', '1');
    await expect(page.getByRole('button', { name: 'Place the 9' })).toBeHidden();
    await expect(page.getByRole('link', { name: 'That move is a Hidden Single' })).toBeVisible();
});

test.describe('with the 3D scene', () => {
    test.use({ viewport: { width: 360, height: 640 } });

    test.beforeEach(async ({ page }) => {
        await page.addInitScript(mark => {
            const { prototype } = WebGL2RenderingContext;
            const readParameter: unknown = Object.getOwnPropertyDescriptor(prototype, 'getParameter')?.value;

            Object.defineProperty(prototype, 'getParameter', {
                value(this: WebGL2RenderingContext, name: number) {
                    const value: unknown = typeof readParameter === 'function' ? readParameter.call(this, name) : null;

                    return typeof value === 'string' ? value.replaceAll(/swiftshader|llvmpipe/giu, 'Graphics card') : value;
                }
            });
            Object.defineProperty(prototype, 'drawArraysInstanced', {
                value: () => window.performance.mark(mark)
            });
        }, DRAW_MARK);
    });

    test('places the missing digit from the keyboard and carries it to the playable board', async ({ page }) => {
        await page.goto('/');
        await expect(story(page)).toHaveAttribute('data-stage', 'READY');

        const placeButton = page.getByRole('button', { name: 'Place the 9' });

        await expect(story(page)).toHaveAttribute('data-placed', 'false');
        await placeButton.focus();
        await expect(story(page)).toHaveAttribute('data-words', 'BOARD');
        await page.keyboard.press('Enter');
        await expect(story(page)).toHaveAttribute('data-placed', 'true');
        await expect(page.getByRole('link', { name: 'That move is a Hidden Single' })).toBeFocused();

        await expect(page.locator('.home__play .sudoku-board__row').nth(2).locator('.sudoku-cell').nth(6)).toHaveText('9');
    });

    test('lets the reader pause and resume the motion', async ({ page }) => {
        await page.goto('/');
        await expect(story(page)).toHaveAttribute('data-stage', 'READY');
        await page.getByRole('button', { name: 'Pause motion' }).click();
        await expect.poll(() => countDraws(page)).toBe(0);
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await expect(story(page)).toHaveAttribute('data-stage', 'READY');
        await expect.poll(() => countDraws(page)).toBe(0);
        await page.getByRole('button', { name: 'Resume motion' }).click();
        await expect.poll(() => countDraws(page)).toBeGreaterThan(0);
    });

    test('draws the scene once per frame', async ({ page }) => {
        await page.goto('/');
        await expect(story(page)).toHaveAttribute('data-stage', 'READY');
        await expect.poll(() => countDraws(page)).toBe(DRAWS_PER_FRAME);
    });

    test('places the missing digit when the pointer rests on its tile before the click', async ({ page }) => {
        await page.goto('/');
        await expect(story(page)).toHaveAttribute('data-stage', 'READY');
        await page.getByRole('button', { name: 'Place the 9' }).focus();
        await expect(story(page)).toHaveAttribute('data-words', 'BOARD');
        await expect(async () => {
            await page.mouse.move(TARGET_TILE.x, TARGET_TILE.y);
            await countDraws(page);
            await page.mouse.click(TARGET_TILE.x, TARGET_TILE.y);
            expect(await story(page).getAttribute('data-placed')).toBe('true');
        }).toPass();
    });

    test('gives the header back when a story link opens another page', async ({ page }) => {
        await page.goto('/');
        await expect(story(page)).toHaveAttribute('data-stage', 'READY');
        await page.getByRole('link', { name: 'How the X-Wing works' }).focus();
        await expect(story(page)).toHaveAttribute('data-words', 'HINT');
        await page.keyboard.press('Enter');
        await expect(page).toHaveURL(/x-wing/u);
        await expect(page.locator('.site-header')).toBeInViewport();
        await expect(page.locator('html')).not.toHaveAttribute('data-story');
    });

    test('keeps the still pictures for a reader who saves data', async ({ page }) => {
        await page.addInitScript(() => {
            Object.defineProperty(window.navigator, 'connection', { value: { saveData: true } });
        });
        await page.goto('/', { waitUntil: 'networkidle' });
        await expect(story(page)).toHaveAttribute('data-words', 'FIELD');
        await expect(page.locator('.story__canvas canvas')).toHaveCount(0);
    });

    test('starts the 3D scene again after Reduce Motion is turned on and off', async ({ page }) => {
        await page.goto('/');
        await expect(story(page)).toHaveAttribute('data-stage', 'READY');
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await expect(page.locator('.story__canvas canvas')).toHaveCount(0);
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await expect(story(page)).toHaveAttribute('data-stage', 'READY');
        await expect(page.locator('.story__canvas canvas')).toHaveCount(1);
    });
});

test.describe('on a small phone with the largest text', () => {
    test.use({ viewport: { width: 375, height: 553 } });

    test('keeps every difficulty name inside its link', async ({ page }) => {
        await page.goto('/de/');
        await page.locator('.comfort-control button').last().click();

        const overflows = await page
            .locator('.home__levels .link-list a')
            .evaluateAll(links => links.map(({ clientWidth, scrollWidth }) => scrollWidth - clientWidth));

        expect(overflows).toEqual([0, 0, 0, 0, 0, 0, 0]);
    });

    test('keeps the words of every scene on the screen', async ({ page }) => {
        await page.goto('/de/');
        await page.locator('.comfort-control button').last().click();

        for (const { scene } of sceneHeadings) {
            await scrollToScene(page, scene);

            const words = page.locator(`[data-story-scene="${scene}"] .story__words > :visible`);

            await expect(words.first()).toBeInViewport({ ratio: 1 });
            await expect(words.last()).toBeInViewport({ ratio: 1 });
        }
    });
});

test.describe('on a phone held sideways', () => {
    test.use({ viewport: { width: 667, height: 375 } });

    test('stacks the scenes so that no words are cut off', async ({ page }) => {
        await page.goto('/');
        await expect(page.locator('.story__canvas')).toBeHidden();
        await page.getByRole('link', { name: 'How the X-Wing works' }).scrollIntoViewIfNeeded();
        await expect(page.getByRole('link', { name: 'How the X-Wing works' })).toBeInViewport({ ratio: 1 });
    });
});

test.describe('without motion', () => {
    test.use({ contextOptions: { reducedMotion: 'reduce' } });

    test('stacks the scenes as still pictures', async ({ page }) => {
        await page.goto('/');
        await expect(page.locator('.story__canvas')).toBeHidden();
        await expect(page.locator('.story__pause')).toBeHidden();
        await expect(story(page)).not.toHaveAttribute('data-scene');

        for (const { heading, scene } of sceneHeadings) {
            const section = page.locator(`[data-story-scene="${scene}"]`);

            await section.scrollIntoViewIfNeeded();
            await expect(section.getByRole('heading', { name: heading })).toBeVisible();
            await expect(section.locator('.story__still img')).not.toHaveJSProperty('naturalWidth', 0);
        }
    });
});

test.describe('without JavaScript', () => {
    test.use({ javaScriptEnabled: false });

    test('shows every scene one after another', async ({ page }) => {
        await page.goto('/');

        for (const { heading } of sceneHeadings) {
            await expect(story(page).getByRole('heading', { name: heading })).toBeVisible();
        }
    });
});
