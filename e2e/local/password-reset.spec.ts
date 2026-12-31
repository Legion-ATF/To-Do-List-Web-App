import { expect, test } from '@playwright/test'
import { signUp } from './helpers'

// The local stack captures outgoing mail instead of sending it.
const MAIL = 'http://127.0.0.1:55424/api/v1'

test('resets a forgotten password from the emailed link', async ({ page, request }) => {
  const { email } = await signUp(page)
  await page.getByRole('button', { name: 'Account menu' }).click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()

  await page.getByRole('link', { name: 'Forgot password?' }).click()
  await page.getByLabel('Email address').fill(email)
  await page.getByRole('button', { name: 'Send reset link' }).click()
  await expect(page.getByRole('status')).toContainText('reset link is on its way')

  let link = ''
  await expect(async () => {
    const found = await (await request.get(`${MAIL}/search?query=to:${email}`)).json()
    const message = await (
      await request.get(`${MAIL}/message/${found.messages[0].ID}`)
    ).json()
    link = message.HTML.match(/href="([^"]*verify[^"]*)"/)[1].replaceAll('&amp;', '&')
  }).toPass()

  await page.goto(link)
  await page.getByLabel('New password', { exact: true }).fill('A-brand-new-pass-2')
  await page.getByLabel('Confirm new password').fill('A-brand-new-pass-2')
  await page.getByRole('button', { name: 'Update password' }).click()
  await expect(page.getByRole('status')).toContainText('password has been updated')
})
