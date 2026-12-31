import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ListItemRow } from '../components/ListItemRow'
import { ListSharingDialog } from '../components/ListSharingDialog'

const repository = vi.hoisted(() => ({
  getListMembers: vi.fn(),
  shareTodoList: vi.fn(),
  removeListMember: vi.fn(),
}))

vi.mock('../../../repositories/todoListSharingRepository', () => repository)

const list = { id: 'list-1', name: 'Trip', openItemCount: 0 }

function renderDialog(isSharedWithMe = false, onLeft = vi.fn()) {
  render(
    <ListSharingDialog
      currentUserId="me"
      list={{ ...list, isSharedWithMe }}
      onClose={vi.fn()}
      onLeft={onLeft}
    />,
  )
  return onLeft
}

beforeEach(() => {
  vi.resetAllMocks()
  repository.getListMembers.mockResolvedValue({ data: [], error: null })
  repository.removeListMember.mockResolvedValue({ data: undefined, error: null })
})

describe('list sharing', () => {
  it('explains when no account matches the email', async () => {
    repository.shareTodoList.mockResolvedValue({ data: 'user_not_found', error: null })
    const user = userEvent.setup()
    renderDialog()

    await user.type(screen.getByLabelText(/Email of the person/), 'x@example.test')
    await user.click(screen.getByRole('button', { name: 'Share' }))

    expect(screen.getByRole('alert')).toHaveTextContent('No account was found')
  })

  it('lets a member leave', async () => {
    const user = userEvent.setup()
    const onLeft = renderDialog(true)

    await user.click(screen.getByRole('button', { name: 'Leave list' }))

    expect(repository.removeListMember).toHaveBeenCalledWith('list-1', 'me')
    expect(onLeft).toHaveBeenCalled()
  })

  it('hides owner-only actions from members', () => {
    render(
      <ul>
        <ListItemRow
          canManage
          isSelected
          list={{ ...list, isSharedWithMe: true }}
          onDeleteRequest={vi.fn()}
          onRenameRequest={vi.fn()}
          onSelect={vi.fn()}
          onShareRequest={vi.fn()}
        />
      </ul>,
    )

    expect(screen.queryByRole('button', { name: /Rename|Delete/ })).toBeNull()
    expect(screen.getByRole('button', { name: 'Sharing options for Trip' })).toBeVisible()
  })
})
