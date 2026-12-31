import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AppRouter } from '../../../app/AppRouter'
import { AuthProvider } from '../../auth/hooks/AuthProvider'

const authMocks = vi.hoisted(() => ({
  getSession: vi.fn(),
  onAuthStateChange: vi.fn(),
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  signOut: vi.fn(),
}))

const repositoryMocks = vi.hoisted(() => ({
  getTodoLists: vi.fn(),
  createTodoList: vi.fn(),
  renameTodoList: vi.fn(),
  deleteTodoList: vi.fn(),
  getTodoItems: vi.fn(),
  createTodoItem: vi.fn(),
  editTodoItem: vi.fn(),
  toggleTodoItem: vi.fn(),
  deleteTodoItem: vi.fn(),
}))

vi.mock('../../../lib/supabase', () => ({
  supabase: {
    auth: authMocks,
  },
}))

vi.mock('../../../repositories/todoListRepository', () => ({
  getTodoLists: repositoryMocks.getTodoLists,
  createTodoList: repositoryMocks.createTodoList,
  renameTodoList: repositoryMocks.renameTodoList,
  deleteTodoList: repositoryMocks.deleteTodoList,
}))

vi.mock('../../../repositories/todoItemRepository', () => ({
  getTodoItems: repositoryMocks.getTodoItems,
  createTodoItem: repositoryMocks.createTodoItem,
  editTodoItem: repositoryMocks.editTodoItem,
  toggleTodoItem: repositoryMocks.toggleTodoItem,
  deleteTodoItem: repositoryMocks.deleteTodoItem,
}))

interface MemoryList {
  id: string
  ownerId: string
  name: string
  createdAt: string
  updatedAt: string
  openItemCount: number
}

let persistedLists: MemoryList[] = []

function configureAuthenticatedSession() {
  authMocks.getSession.mockResolvedValue({
    data: {
      session: {
        user: { id: 'user-1', email: 'workspace.user@example.com' },
      },
    },
    error: null,
  })
  authMocks.onAuthStateChange.mockReturnValue({
    data: { subscription: { unsubscribe: vi.fn() } },
  })
  authMocks.signOut.mockResolvedValue({ error: null })
}

function configureMemoryListRepository() {
  persistedLists = []
  repositoryMocks.getTodoLists.mockImplementation(async () => ({
    data: persistedLists.map((list) => ({ ...list })),
    error: null,
  }))
  repositoryMocks.createTodoList.mockImplementation(
    async ({ name }: { name: string }) => {
      const created: MemoryList = {
        id: `list-${persistedLists.length + 1}`,
        ownerId: 'user-1',
        name,
        createdAt: '2026-12-31T08:00:00.000Z',
        updatedAt: '2026-12-31T08:00:00.000Z',
        openItemCount: 0,
      }
      persistedLists = [...persistedLists, created]
      return { data: created, error: null }
    },
  )
  repositoryMocks.renameTodoList.mockImplementation(
    async ({ listId, name }: { listId: string; name: string }) => {
      let renamed: MemoryList | undefined
      persistedLists = persistedLists.map((list) => {
        if (list.id !== listId) return list
        renamed = { ...list, name }
        return renamed
      })
      return { data: renamed, error: null }
    },
  )
  repositoryMocks.deleteTodoList.mockImplementation(
    async ({ listId }: { listId: string }) => {
      persistedLists = persistedLists.filter((list) => list.id !== listId)
      return { data: undefined, error: null }
    },
  )
  repositoryMocks.getTodoItems.mockResolvedValue({ data: [], error: null })
}

function renderWorkspace() {
  window.history.replaceState(null, '', '/app')
  return render(
    <AuthProvider>
      <AppRouter />
    </AuthProvider>,
  )
}

beforeEach(() => {
  vi.clearAllMocks()
  configureAuthenticatedSession()
  configureMemoryListRepository()
})

describe('AppRouter /app workspace integration', () => {
  it('loads lists and signs out', async () => {
    const user = userEvent.setup()
    renderWorkspace()

    expect(
      await screen.findByRole('heading', { name: 'No lists created yet' }),
    ).toBeVisible()
    expect(repositoryMocks.getTodoLists).toHaveBeenCalled()
    expect(screen.queryByText('List storage not connected')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Account menu' }))
    const menu = screen.getByRole('menu', { name: 'Account options' })
    expect(within(menu).getByText('workspace.user@example.com')).toBeVisible()

    await user.click(within(menu).getByRole('menuitem', { name: 'Sign out' }))
    expect(authMocks.signOut).toHaveBeenCalledTimes(1)
    await waitFor(() => {
      expect(window.location.pathname).toBe('/login')
    })
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeVisible()
  })

  it('creates, renames and deletes lists', async () => {
    const user = userEvent.setup()
    renderWorkspace()

    await screen.findByRole('heading', { name: 'No lists created yet' })
    await user.click(screen.getByRole('button', { name: '+ New list' }))

    const createDialog = screen.getByRole('dialog', { name: 'Create new list' })
    await user.type(within(createDialog).getByLabelText('List name'), 'Work')
    await user.click(within(createDialog).getByRole('button', { name: 'Create list' }))

    expect(await screen.findByRole('heading', { name: 'Work' })).toBeVisible()
    expect(repositoryMocks.createTodoList).toHaveBeenCalledWith({ name: 'Work' })
    expect(screen.getByRole('button', { name: /^Work/ })).toHaveAttribute(
      'aria-current',
      'page',
    )

    await user.click(screen.getByRole('button', { name: 'Rename Work' }))
    const renameDialog = screen.getByRole('dialog', { name: 'Rename list' })
    const nameInput = within(renameDialog).getByLabelText('List name')
    await user.clear(nameInput)
    await user.type(nameInput, 'Home')
    await user.click(within(renameDialog).getByRole('button', { name: 'Save name' }))

    expect(await screen.findByRole('heading', { name: 'Home' })).toBeVisible()
    expect(repositoryMocks.renameTodoList).toHaveBeenCalledWith({
      listId: 'list-1',
      name: 'Home',
    })

    await user.click(screen.getByRole('button', { name: 'Delete Home' }))
    const deleteDialog = screen.getByRole('dialog', { name: 'Delete list?' })
    await user.click(within(deleteDialog).getByRole('button', { name: 'Delete list' }))

    expect(
      await screen.findByRole('heading', { name: 'No lists created yet' }),
    ).toBeVisible()
    expect(repositoryMocks.deleteTodoList).toHaveBeenCalledWith({ listId: 'list-1' })
  })
})
