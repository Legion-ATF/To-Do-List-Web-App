import { expect, test } from '@playwright/test'
import { addTask, createList, signUp } from './helpers'

test('reorders by drag and drop and keyboard, and persists', async ({ page }) => {
  await signUp(page)
  await createList(page, 'Plan')
  for (const text of ['Alpha', 'Bravo', 'Charlie']) await addTask(page, text)

  const rows = page.getByRole('list', { name: 'Tasks in Plan' }).locator('li')
  await rows.nth(2).dragTo(rows.nth(0))
  await expect(page.getByText('Moved "Charlie" to position 1 of 3.')).toBeVisible()

  const moveDown = page.getByRole('button', { name: 'Move "Charlie" down' })
  await moveDown.press('Enter')
  await expect(page.getByText('Moved "Charlie" to position 2 of 3.')).toBeVisible()
  await expect(moveDown).toBeFocused()

  await page.reload()
  await expect(rows).toContainText(['Alpha', 'Charlie', 'Bravo'])
})
