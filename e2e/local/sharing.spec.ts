import { expect, test } from '@playwright/test'
import { addTask, createList, signUp } from './helpers'

test('shares a list, collaborates and leaves', async ({ browser }) => {
  const ownerPage = await (await browser.newContext()).newPage()
  const memberPage = await (await browser.newContext()).newPage()
  const member = await signUp(memberPage)
  await signUp(ownerPage)
  await createList(ownerPage, 'Team trip')
  await addTask(ownerPage, 'Book flights')

  await ownerPage.getByRole('button', { name: 'Sharing options for Team trip' }).click()
  await ownerPage.getByLabel('Email of the person to add').fill(member.email)
  await ownerPage.getByRole('button', { name: 'Share', exact: true }).click()
  await expect(ownerPage.getByText(`Shared with ${member.email}.`)).toBeVisible()

  await memberPage.reload()
  await expect(memberPage.getByRole('heading', { name: 'Team trip' })).toBeVisible()
  await expect(memberPage.getByRole('button', { name: 'Delete Team trip' })).toHaveCount(
    0,
  )
  await addTask(memberPage, 'Pack bags')

  await memberPage.getByRole('button', { name: 'Sharing options for Team trip' }).click()
  await memberPage.getByRole('button', { name: 'Leave list' }).click()
  await expect(memberPage.getByText('You left "Team trip".')).toBeVisible()
  await expect(
    memberPage.getByRole('heading', { name: 'No lists created yet' }),
  ).toBeVisible()
})
