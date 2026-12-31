import { useState } from 'react'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { WorkspaceShell } from '../components/WorkspaceShell'
import type { WorkspaceListItem, WorkspaceListsStatus } from '../types'

interface HarnessProps {
  initialLists?: WorkspaceListItem[]
  initialSelectedId?: string | null
  status?: WorkspaceListsStatus
  errorMessage?: string | null
  onSignOut?: () => Promise<{ error: string | null }>
  onRetryLoad?: () => void
}

function WorkspaceHarness({
  initialLists = [
    { id: 'list-1', name: 'Personal', openItemCount: 3 },
    { id: 'list-2', name: 'Work', openItemCount: 0 },
  ],
  initialSelectedId = 'list-1',
  status = 'ready',
  errorMessage = null,
  onSignOut = vi.fn().mockResolvedValue({ error: null }),
  onRetryLoad,
}: HarnessProps) {
  const [lists, setLists] = useState<WorkspaceListItem[]>(initialLists)
  const [selectedListId, setSelectedListId] = useState<string | null>(initialSelectedId)

  return (
    <WorkspaceShell
      lists={lists}
      listsErrorMessage={errorMessage}
      listsStatus={status}
      onCreateList={async (name) => {
        const created: WorkspaceListItem = {
          id: `list-${lists.length + 1}`,
          name,
          openItemCount: 0,
        }
        setLists((current) => [...current, created])
        setSelectedListId(created.id)
        return { error: null }
      }}
      onDeleteList={async (listId) => {
        const remaining = lists.filter((item) => item.id !== listId)
        setLists(remaining)
        setSelectedListId((current) =>
          current === listId ? (remaining[0]?.id ?? null) : current,
        )
        return { error: null }
      }}
      onRenameList={async (listId, name) => {
        setLists((current) =>
          current.map((item) => (item.id === listId ? { ...item, name } : item)),
        )
        return { error: null }
      }}
      onRetryLoad={onRetryLoad}
      onSelectList={setSelectedListId}
      onSignOut={onSignOut}
      selectedListId={selectedListId}
      userEmail="alex@example.com"
    />
  )
}

describe('WorkspaceShell list navigation and states', () => {
  it('renders header, lists, open-item counts, and highlights the selected list', () => {
    render(<WorkspaceHarness />)

    expect(screen.getByText('TO-DO LIST')).toBeVisible()
    expect(screen.getByRole('button', { name: 'Account menu' })).toBeVisible()

    const listNav = screen.getByRole('list', { name: 'Your lists' })
    const items = within(listNav).getAllByRole('listitem')
    expect(items).toHaveLength(2)

    const personalButton = within(items[0]).getByRole('button', { name: /^Personal/ })
    expect(personalButton).toHaveAttribute('aria-current', 'page')
    expect(within(personalButton).getByLabelText('3 open tasks')).toHaveTextContent('3')

    const workButton = within(items[1]).getByRole('button', { name: /^Work/ })
    expect(workButton).not.toHaveAttribute('aria-current')
    expect(within(workButton).getByLabelText('0 open tasks')).toHaveTextContent('0')

    expect(screen.getByRole('heading', { name: 'Personal' })).toBeVisible()
  })

  it('displays unavailable open-item count safely without showing zero', () => {
    render(
      <WorkspaceHarness
        initialLists={[{ id: 'list-1', name: 'Inbox', openItemCount: null }]}
      />,
    )

    const inboxButton = screen.getByRole('button', { name: /^Inbox/ })
    expect(
      within(inboxButton).getByLabelText('Open task count unavailable'),
    ).toHaveTextContent('—')
  })

  it('renders loading, empty, and error states distinctly', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()

    const { rerender } = render(
      <WorkspaceHarness initialLists={[]} initialSelectedId={null} status="loading" />,
    )
    expect(screen.getByRole('status')).toHaveTextContent('Loading lists…')

    rerender(
      <WorkspaceHarness
        errorMessage="Network timeout."
        initialLists={[]}
        initialSelectedId={null}
        onRetryLoad={onRetry}
        status="error"
      />,
    )
    expect(screen.getByRole('alert')).toHaveTextContent('Unable to load lists')
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(onRetry).toHaveBeenCalledTimes(1)

    rerender(
      <WorkspaceHarness initialLists={[]} initialSelectedId={null} status="ready" />,
    )
    expect(screen.getByRole('heading', { name: 'No lists created yet' })).toBeVisible()
  })
})

describe('WorkspaceShell list mutations and account menu', () => {
  it('validates and creates a new list and selects it', async () => {
    const user = userEvent.setup()
    render(<WorkspaceHarness />)

    await user.click(screen.getByRole('button', { name: '+ New list' }))
    const dialog = screen.getByRole('dialog', { name: 'Create new list' })

    await user.click(within(dialog).getByRole('button', { name: 'Create list' }))
    expect(within(dialog).getByRole('alert')).toHaveTextContent('Enter a list name.')

    await user.type(within(dialog).getByLabelText('List name'), 'Groceries')
    await user.click(within(dialog).getByRole('button', { name: 'Create list' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const createdButton = screen.getByRole('button', { name: /^Groceries/ })
    expect(createdButton).toHaveAttribute('aria-current', 'page')
    expect(screen.getByRole('heading', { name: 'Groceries' })).toBeVisible()
  })

  it('renames an existing list and updates the navigation immediately', async () => {
    const user = userEvent.setup()
    render(<WorkspaceHarness />)

    await user.click(screen.getByRole('button', { name: 'Rename Personal' }))
    const dialog = screen.getByRole('dialog', { name: 'Rename list' })
    const input = within(dialog).getByLabelText('List name')

    expect(input).toHaveValue('Personal')
    await user.clear(input)
    await user.type(input, 'Home & Family')
    await user.click(within(dialog).getByRole('button', { name: 'Save name' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Home & Family/ })).toHaveAttribute(
      'aria-current',
      'page',
    )
    expect(screen.getByRole('heading', { name: 'Home & Family' })).toBeVisible()
  })

  it('requires confirmation before deleting a list and supports cancelling', async () => {
    const user = userEvent.setup()
    render(<WorkspaceHarness />)

    await user.click(screen.getByRole('button', { name: 'Delete Personal' }))
    const dialog = screen.getByRole('dialog', { name: 'Delete list?' })
    expect(
      within(dialog).getByText(/permanently removes the list and all tasks inside it/i),
    ).toBeVisible()

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Personal/ })).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'Delete Personal' }))
    const confirmDialog = screen.getByRole('dialog', { name: 'Delete list?' })
    await user.click(within(confirmDialog).getByRole('button', { name: 'Delete list' }))

    expect(screen.queryByRole('button', { name: /^Personal/ })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /^Work/ })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('shows empty state after deleting the final remaining list', async () => {
    const user = userEvent.setup()
    render(
      <WorkspaceHarness
        initialLists={[{ id: 'list-1', name: 'Only list', openItemCount: 1 }]}
        initialSelectedId="list-1"
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Delete Only list' }))
    const dialog = screen.getByRole('dialog', { name: 'Delete list?' })
    await user.click(within(dialog).getByRole('button', { name: 'Delete list' }))

    expect(screen.getByRole('heading', { name: 'No lists created yet' })).toBeVisible()
  })

  it(
    'supports keyboard Escape dismissal for dialogs and account menu, and signs out',
    async () => {
      const user = userEvent.setup()
      const onSignOut = vi.fn().mockResolvedValue({ error: null })
      render(<WorkspaceHarness onSignOut={onSignOut} />)

      await user.click(screen.getByRole('button', { name: '+ New list' }))
      expect(screen.getByRole('dialog', { name: 'Create new list' })).toBeVisible()
      await user.keyboard('{Escape}')
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'Account menu' }))
      const menu = screen.getByRole('menu', { name: 'Account options' })
      expect(within(menu).getByText('alex@example.com')).toBeVisible()

      await user.keyboard('{Escape}')
      expect(screen.queryByRole('menu')).not.toBeInTheDocument()

      await user.click(screen.getByRole('button', { name: 'Account menu' }))
      await user.click(screen.getByRole('menuitem', { name: 'Sign out' }))
      expect(onSignOut).toHaveBeenCalledTimes(1)
    },
  )
})

describe('Workspace keyboard focus management', () => {
  it('traps focus inside list dialogs and restores the trigger on close', async () => {
    const user = userEvent.setup()
    render(<WorkspaceHarness />)

    const createButton = screen.getByRole('button', { name: '+ New list' })
    await user.click(createButton)

    const dialog = screen.getByRole('dialog', { name: 'Create new list' })
    const closeButton = within(dialog).getByRole('button', {
      name: 'Close Create new list',
    })
    const submitButton = within(dialog).getByRole('button', { name: 'Create list' })
    const shellHeader = document.querySelector(
      '[data-workspace-shell] > header',
    ) as HTMLElement

    expect(closeButton).toHaveFocus()
    expect(shellHeader.inert).toBe(true)

    await user.tab({ shift: true })
    expect(submitButton).toHaveFocus()

    await user.tab()
    expect(closeButton).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(shellHeader.inert).toBe(false)
    expect(createButton).toHaveFocus()
  })

  it('traps focus in the mobile list drawer and restores its trigger', async () => {
    const user = userEvent.setup()
    render(<WorkspaceHarness />)

    const openButton = screen.getByRole('button', { name: 'Open lists navigation' })
    await user.click(openButton)

    const drawer = screen.getByRole('dialog', { name: 'Workspace lists' })
    const closeButton = within(drawer).getByRole('button', {
      name: 'Close lists navigation',
    })
    const lastAction = within(drawer).getByRole('button', { name: 'Delete Work' })

    const shellHeader = document.querySelector(
      '[data-workspace-shell] > header',
    ) as HTMLElement

    expect(closeButton).toHaveFocus()
    expect(shellHeader.inert).toBe(true)

    await user.tab({ shift: true })
    expect(lastAction).toHaveFocus()

    await user.tab()
    expect(closeButton).toHaveFocus()

    await user.keyboard('{Escape}')
    expect(
      screen.queryByRole('dialog', { name: 'Workspace lists' }),
    ).not.toBeInTheDocument()
    expect(openButton).toHaveFocus()
    expect(shellHeader.inert).toBe(false)
  })
})
