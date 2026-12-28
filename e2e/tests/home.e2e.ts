import { expect, test } from 'e2e';

test('the app starts', async ({ app, screen }) => {
    await app.open();
    await expect(screen.getByText('Hello from one Mac!')).toBeVisible();
});
