import { expect, test } from '@playwright/test'

test('loads the application foundation page', async ({ page }) => {
  await page.goto('/')

  await expect(
    page.getByRole('heading', { name: 'Make space for what matters.' }),
  ).toBeVisible()
  await expect(
    page.getByRole('heading', { name: 'Backend configuration' }),
  ).toBeVisible()
})

test('does not introduce horizontal overflow on a narrow mobile viewport', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 })
  await page.goto('/')

  const hasHorizontalOverflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > document.documentElement.clientWidth
  })

  expect(hasHorizontalOverflow).toBe(false)
})
