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

for (const colorScheme of ['light', 'dark'] as const) {
  test(`has no detectable WCAG violations in ${colorScheme} mode`, async ({ page }) => {
    await page.emulateMedia({ colorScheme })
    await page.goto('/login')
    await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible()
    await expectNoViolations(page)

    await signUp(page)
    await createList(page, 'Audit')
    await page.getByRole('button', { name: /Add a due date/ }).click()
    await page.getByLabel('Due date').fill('2020-01-01')
    await addTask(page, 'Overdue task')
    await addTask(page, 'Finished task')
    await page.getByRole('checkbox', { name: /Finished task/ }).click()
    await expect(page.getByText('Task completed.')).toBeVisible()
    await expectNoViolations(page)

    await page.getByRole('button', { name: 'Sharing options for Audit' }).click()
    await expectNoViolations(page)
  })
}
