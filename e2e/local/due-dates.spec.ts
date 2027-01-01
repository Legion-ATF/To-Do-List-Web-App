import { expect, test } from '@playwright/test'
import { addTask, createList, signUp } from './helpers'

test('sets, persists and clears a due date', async ({ page }) => {
  await signUp(page)
  await createList(page, 'Errands')

  await page.getByRole('button', { name: /Add a due date/ }).click()
  await page.getByLabel('Due date').fill('2020-01-01')
  await addTask(page, 'Renew passport')
  await expect(page.getByText(/Overdue/)).toBeVisible()

  await page.reload()
  await expect(page.locator('time[datetime="2020-01-01"]')).toBeVisible()

  await page.getByRole('button', { name: 'Edit "Renew passport"' }).click()
  await page.getByRole('button', { name: 'Clear due date' }).last().click()
  await page.getByRole('button', { name: 'Save task' }).click()
  await expect(
    page.getByRole('status').filter({ hasText: 'Task updated.' }),
  ).toBeVisible()

  await page.reload()
  await expect(page.getByRole('checkbox', { name: /Renew passport/ })).toBeVisible()
  await expect(page.locator('time')).toHaveCount(0)
})
