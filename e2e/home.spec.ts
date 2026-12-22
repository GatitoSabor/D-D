import { expect, test } from '@playwright/test'

test('loads the initial local-table screen', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Mesa 2D' })).toBeVisible()
  await expect(page.getByText('Modo local')).toBeVisible()
  await expect(page.getByLabel('Tablero 2D local')).toBeVisible()
})
