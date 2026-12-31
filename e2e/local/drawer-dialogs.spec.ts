import { expect, test } from '@playwright/test'
import { signUp } from './helpers'

test.use({ viewport: { width: 390, height: 844 } })

for (const action of ['Rename', 'Delete']) {
  test(`${action} from the phone drawer leaves the page usable`, async ({ page }) => {
    await signUp(page)
    await page.getByRole('button', { name: 'Create your first list' }).click()
    await page.getByRole('dialog').getByRole('textbox').fill('Errands')
    await page.getByRole('dialog').getByRole('textbox').press('Enter')

    await page.getByRole('banner').locator('button[aria-controls]').first().click()
    await page.getByRole('button', { name: `${action} Errands` }).click()
    await expect(page.getByRole('dialog')).toHaveCount(1)
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toHaveCount(0)

    await expect(page.locator('[inert]')).toHaveCount(0)
  })
}
