import { expect, test } from '@playwright/test'
import { addTask, createList, signUp } from './helpers'

test('searches and sorts the selected list by keyboard', async ({ page }) => {
  await signUp(page)
  await createList(page, 'Groceries')
  await addTask(page, 'Milk')
  await addTask(page, 'Apples')

  const rows = page.getByRole('list', { name: 'Tasks in Groceries' }).locator('li')
  await page.getByLabel('Sort by').selectOption('alphabetical')
  await expect(rows).toContainText(['Apples', 'Milk'])

  await page.getByRole('searchbox', { name: 'Search tasks' }).fill('mil')
  await expect(rows).toHaveCount(1)
  await page.getByRole('button', { name: 'Clear search' }).press('Enter')
  await expect(rows).toHaveCount(2)
})
