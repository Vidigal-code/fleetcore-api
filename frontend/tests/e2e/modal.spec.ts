import { expect, test } from '@playwright/test';

import { fleetFixtures, startFleetSession } from './support/fleet';

test.beforeEach(async ({ page }) => {
  await startFleetSession(page);
  await page.goto('/vehicles');
});

test('keeps focus in the edit dialog and restores it after Escape or backdrop dismissal', async ({ page }) => {
  const edit = page.getByRole('button', { name: 'Editar veículo' });
  await edit.click();
  const dialog = page.getByRole('dialog', { name: 'Atualizar veículo' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Fechar', exact: true })).toBeFocused();

  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('textbox').first()).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Fechar', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(edit).toBeFocused();

  await edit.click();
  await page.mouse.click(4, 4);
  await expect(dialog).not.toBeVisible();
  await expect(edit).toBeFocused();
});

test('selects a model in the modal and dismisses the dropdown before the dialog', async ({ page }) => {
  await page.getByRole('button', { name: 'Editar veículo' }).click();
  const dialog = page.getByRole('dialog', { name: 'Atualizar veículo' });
  const model = dialog.getByRole('combobox', { name: /^Modelo/ });
  await model.click();
  await page.getByRole('option', { name: fleetFixtures.model.name }).click();
  await expect(model).toContainText(fleetFixtures.model.name);
  await expect(page.getByRole('listbox')).not.toBeVisible();

  await model.click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('listbox')).not.toBeVisible();
  await expect(dialog).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
});
