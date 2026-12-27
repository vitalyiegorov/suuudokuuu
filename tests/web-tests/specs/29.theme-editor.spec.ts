import { expect, test } from '@playwright/test';
import { ThemeEditorScreenSelectorsEnum, ThemesScreenSelectorsEnum } from '@suuudokuuu/game-app/src/selectors';

const contrastWarning = /^Primary text on Screen background: .+ — minimum/u;

test('edits, checks, resets, saves, duplicates and deletes a custom theme', async ({ page }) => {
    const dialogMessages: string[] = [];
    let isDialogAccepted = false;

    page.on('dialog', async dialog => {
        dialogMessages.push(dialog.message());
        await (isDialogAccepted ? dialog.accept() : dialog.dismiss());
    });

    const themes = page.getByTestId(ThemesScreenSelectorsEnum.Root);
    const editor = page.getByTestId(ThemeEditorScreenSelectorsEnum.Root);
    const nameInput = editor.getByTestId(ThemeEditorScreenSelectorsEnum.NameInput);
    const saveButton = page.getByTestId(ThemeEditorScreenSelectorsEnum.SaveButton);
    const primaryText = editor.getByRole('button', { name: 'Primary text', exact: true });
    const swatch = primaryText.locator('div').last();
    const colorSheet = page.getByRole('dialog');
    const getSwatchColor = () => swatch.evaluate(element => getComputedStyle(element).backgroundColor);
    const pickPaleColor = async () => {
        await primaryText.click();
        await colorSheet
            .getByRole('slider')
            .first()
            .click({ position: { x: 1, y: 1 } });
    };

    await page.goto('/settings/themes');
    await page.getByTestId(ThemesScreenSelectorsEnum.CreateButton).click();
    await expect(nameInput).toHaveValue('My theme');
    await expect(editor.getByTestId(ThemeEditorScreenSelectorsEnum.DeleteButton)).toHaveCount(0);

    await editor.getByRole('button', { name: 'Light', exact: true }).click();
    const lightColor = await getSwatchColor();

    await pickPaleColor();
    await colorSheet.getByRole('button', { name: 'Cancel' }).click();
    await expect(swatch).toHaveCSS('background-color', lightColor);
    await expect(editor.getByText(contrastWarning)).toHaveCount(0);

    await pickPaleColor();
    await colorSheet.getByRole('button', { name: 'Apply' }).click();
    await expect(editor.getByText(contrastWarning)).toBeVisible();
    const paleColor = await getSwatchColor();
    expect(paleColor).not.toBe(lightColor);

    await editor.getByRole('button', { name: 'Dark', exact: true }).click();
    await expect(editor.getByText(contrastWarning)).toHaveCount(0);
    await editor.getByRole('button', { name: 'Light', exact: true }).click();
    await expect(swatch).toHaveCSS('background-color', paleColor);

    await saveButton.click();
    await expect.poll(() => dialogMessages).toEqual(['Low contrast\nSome color combinations are hard to read. Save anyway?']);
    await page.goBack();
    await expect.poll(() => dialogMessages.at(1)).toBe('Discard changes?\nAll progress will be lost');
    await expect(editor).toBeVisible();

    await page.getByRole('button', { name: 'Reset', exact: true }).click();
    await expect(swatch).toHaveCSS('background-color', lightColor);
    await expect(editor.getByText(contrastWarning)).toHaveCount(0);

    await nameInput.fill(' ');
    await saveButton.click();
    await expect(editor.getByText('Enter a theme name')).toBeVisible();
    await nameInput.fill('Mine');
    await expect(editor.getByText('Enter a theme name')).toHaveCount(0);
    await saveButton.click();
    await expect(editor).not.toBeVisible();

    const mine = themes.getByRole('button', { name: 'Mine', exact: true });
    const copy = themes.getByRole('button', { name: 'Mine copy', exact: true });

    await expect(mine).toBeVisible();
    await mine.getByRole('button', { name: 'Edit' }).click();
    await editor.getByRole('button', { name: 'Duplicate' }).click();
    await expect(copy).toBeVisible();
    await copy.getByRole('button', { name: 'Edit' }).click();
    await expect(nameInput).toHaveValue('Mine copy');
    await editor.getByTestId(ThemeEditorScreenSelectorsEnum.DeleteButton).click();
    await expect.poll(() => dialogMessages.at(2)).toBe('Delete theme\nThis theme will be removed permanently.');
    await expect(editor).toBeVisible();

    isDialogAccepted = true;
    await editor.getByTestId(ThemeEditorScreenSelectorsEnum.DeleteButton).click();
    await expect(editor).not.toBeVisible();
    await expect(copy).toHaveCount(0);
    await expect(mine).toBeVisible();
});
