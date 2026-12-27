import { expect, test } from '@playwright/test';
import { SITE_LINKS } from '@suuudokuuu/landing-app/src/@generic/constant/site-links.constant';
import { CHAT_PLAY_LINKS } from '@suuudokuuu/landing-app/src/product/constant/chat-play-links.constant';
import { ChatHostEnum } from '@suuudokuuu/landing-app/src/product/enum/chat-host.enum';

const mobileWidth = 390;
const desktopWidth = 1280;

test('shares the puzzle currently shown on the daily board', async ({ page }) => {
    await page.goto('/daily-sudoku');

    await expect(page.getByRole('link', { name: 'Add the plugin first' })).toHaveAttribute('href', SITE_LINKS.CHATGPT_PLUGIN);

    const chatGptLink = page.getByRole('link', { name: 'Play in ChatGPT' });
    const originalHref = await chatGptLink.getAttribute('href');
    await page.getByRole('button', { name: 'Play this puzzle here' }).click();

    const board = page.getByRole('grid');
    await expect(board).toBeVisible();
    await expect(chatGptLink).toHaveAttribute('href', originalHref ?? '');

    const readBoard = () =>
        board
            .getByRole('gridcell')
            .evaluateAll(cells => cells.map(cell => (cell.getAttribute('data-given') === 'true' ? cell.textContent.trim() : '.')).join(''));
    const originalPuzzle = await readBoard();
    await page.getByRole('button', { name: /^New .* puzzle$/u }).click();
    await expect.poll(readBoard).not.toBe(originalPuzzle);

    const prompt = encodeURIComponent(`Use Suuudokuuu to play this Sudoku: ${await readBoard()}`);
    await expect(chatGptLink).toHaveAttribute('href', `${CHAT_PLAY_LINKS[ChatHostEnum.CHATGPT].promptUrl}${prompt}`);
});

for (const width of [mobileWidth, desktopWidth]) {
    test(`keeps both setup anchors below the header at ${width}px`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto('/sudoku-in-chatgpt-and-claude');

        for (const name of ['ChatGPT', 'Claude']) {
            const link = page.getByRole('link', { name, exact: true });
            const href = await link.getAttribute('href');
            await link.click();
            await expect(page).toHaveURL(url => url.hash === href);
            await expect
                .poll(() =>
                    page.locator('.chat-sudoku__setup section:target').evaluate(section => {
                        const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? Infinity;

                        return section.getBoundingClientRect().top - headerBottom;
                    })
                )
                .toBeGreaterThanOrEqual(0);
        }
    });
}
