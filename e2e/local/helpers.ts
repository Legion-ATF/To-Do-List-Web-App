import { expect, type Page } from '@playwright/test'

export async function signUp(page: Page) {
  const email = `e2e-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@example.test`
  const password = 'Local-e2e-only-1!'

  await page.goto('/signup')
  await page.getByLabel('Email address').fill(email)
  await page.getByLabel('Password', { exact: true }).fill(password)
  await page.getByLabel('Confirm password').fill(password)
  await page.getByRole('button', { name: 'Create account' }).click()
  await expect(page).toHaveURL(/\/app$/)

  return { email, password }
}

export async function createList(page: Page, name: string) {
  await page.getByRole('button', { name: '+ New list' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('textbox').fill(name)
  await dialog.getByRole('textbox').press('Enter')
  await expect(page.getByRole('heading', { level: 1, name })).toBeVisible()
}

export async function addTask(page: Page, text: string, dueDate?: string) {
  await page.getByRole('button', { name: 'Add task' }).click()
  const dialog = page.getByRole('dialog', { name: 'Add a task' })
  await dialog.getByLabel('Task').fill(text)
  if (dueDate) await dialog.getByLabel('Due date (optional)').fill(dueDate)
  await dialog.getByRole('button', { name: 'Add task' }).click()
  await expect(
    page.getByRole('checkbox', { name: new RegExp(`"${text}"`) }),
  ).toBeVisible()
}
