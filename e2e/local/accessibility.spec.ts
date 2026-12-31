import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { addTask, createList, signUp } from './helpers'

async function expectNoViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
    .analyze()
  const summary = violations.map(
    ({ id, nodes }) => `${id}: ${nodes.map((node) => node.target).join(' | ')}`,
  )
  expect(summary).toEqual([])
}

async function auditTaskStates(page: Page) {
  await page.getByRole('button', { name: 'Edit "Overdue task"' }).click()
  await expectNoViolations(page)
  await page.keyboard.press('Escape')

  await page.getByRole('button', { name: 'Delete "Overdue task"' }).click()
  await expectNoViolations(page)
  await page.keyboard.press('Escape')

  await page.getByRole('searchbox', { name: 'Search tasks' }).fill('nothing')
  await expectNoViolations(page)
  await page.getByRole('button', { name: 'Clear search' }).click()

  await page.getByRole('button', { name: 'Account menu' }).click()
  await expectNoViolations(page)
  await page.keyboard.press('Escape')
}

async function auditPhoneDrawer(page: Page) {
  await page.setViewportSize({ width: 390, height: 844 })
  await expectNoViolations(page)
  await page.getByRole('button', { name: 'Open lists navigation' }).click()
  await expectNoViolations(page)
}

for (const colorScheme of ['light', 'dark'] as const) {
  test(`has no detectable WCAG violations in ${colorScheme} mode`, async ({ page }) => {
    test.setTimeout(120_000)
    // Dialogs fade in; audit them at rest.
    await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
    await page.goto('/login')
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
    await expectNoViolations(page)
    await page.goto('/forgot-password')
    await expectNoViolations(page)
    await page.goto('/reset-password')
    await expect(page.getByRole('alert')).toBeVisible()
    await expectNoViolations(page)

    await page.getByRole('button', { name: 'Theme: System' }).click()
    await expectNoViolations(page)
    await page.keyboard.press('Escape')

    await signUp(page)
    await createList(page, 'Audit')
    await expectNoViolations(page)
    await page.getByLabel('Due date (optional)').fill('2020-01-01')
    await addTask(page, 'Overdue task')
    await addTask(page, 'Finished task')
    await page.getByRole('checkbox', { name: /Finished task/ }).click()
    await expect(page.getByText('Task completed.')).toBeVisible()
    await expectNoViolations(page)
    await auditTaskStates(page)

    await page.getByRole('button', { name: 'Sharing options for Audit' }).click()
    await expectNoViolations(page)
    await page.keyboard.press('Escape')
    await auditPhoneDrawer(page)
  })
}
