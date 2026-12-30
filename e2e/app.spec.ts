import { expect, test } from '@playwright/test'

test(
  'renders the sign-in experience and backend setup guidance',
  async ({ page }) => {
    await page.goto('/')

    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
    await expect(page.getByLabel('Email address')).toBeVisible()
    await expect(page.getByLabel('Password')).toBeVisible()
    await expect(page.getByText(/Authentication is not configured yet/)).toBeVisible()
  },
)

test(
  'redirects signed-out visitors away from the protected workspace',
  async ({ page }) => {
    await page.goto('/app')

    await expect(page).toHaveURL(/\/login$/)
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
  },
)

test(
  'does not introduce horizontal overflow on a narrow mobile viewport',
  async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 })
    await page.goto('/')

    const hasHorizontalOverflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth
    })

    expect(hasHorizontalOverflow).toBe(false)
  },
)
