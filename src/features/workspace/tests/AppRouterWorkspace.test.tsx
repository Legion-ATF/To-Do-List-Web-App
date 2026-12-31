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

interface MemoryTask {
  id: string
  listId: string
  text: string
  isDone: boolean
  position: number
  createdAt: string
  updatedAt: string
}

let persistedLists: MemoryList[] = []
let persistedTasks: MemoryTask[] = []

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

function configureListRepositoryMocks() {
  repositoryMocks.getTodoLists.mockImplementation(async () => ({
    data: persistedLists.map((list) => ({
      ...list,
      openItemCount: persistedTasks.filter(
        (task) => task.listId === list.id && !task.isDone,
      ).length,
    })),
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
      persistedTasks = persistedTasks.filter((task) => task.listId !== listId)
      return { data: undefined, error: null }
    },
  )
}

function configureTaskRepositoryMocks() {
  repositoryMocks.getTodoItems.mockImplementation(
    async ({ listId }: { listId: string }) => ({
      data: persistedTasks
        .filter((task) => task.listId === listId)
        .sort((left, right) => left.position - right.position),
      error: null,
    }),
  )
  repositoryMocks.createTodoItem.mockImplementation(
    async ({ listId, text }: { listId: string; text: string }) => {
      const created: MemoryTask = {
        id: `task-${persistedTasks.length + 1}`,
        listId,
        text,
        isDone: false,
        position: persistedTasks.filter((task) => task.listId === listId).length + 1,
        createdAt: '2026-12-31T08:00:00.000Z',
        updatedAt: '2026-12-31T08:00:00.000Z',
      }
      persistedTasks = [...persistedTasks, created]
      return { data: created, error: null }
    },
  )
  repositoryMocks.editTodoItem.mockImplementation(
    async ({
      itemId,
      text,
    }: {
      listId: string
      itemId: string
      text: string
    }) => {
      let updated: MemoryTask | undefined
      persistedTasks = persistedTasks.map((task) => {
        if (task.id !== itemId) return task
        updated = { ...task, text, updatedAt: '2026-12-31T08:01:00.000Z' }
        return updated
      })
      return { data: updated, error: null }
    },
  )
  repositoryMocks.toggleTodoItem.mockImplementation(
    async ({
      itemId,
      isDone,
    }: {
      listId: string
      itemId: string
      isDone: boolean
    }) => {
      let updated: MemoryTask | undefined
      persistedTasks = persistedTasks.map((task) => {
        if (task.id !== itemId) return task
        updated = { ...task, isDone, updatedAt: '2026-12-31T08:02:00.000Z' }
        return updated
      })
      return { data: updated, error: null }
    },
  )
  repositoryMocks.deleteTodoItem.mockImplementation(
    async ({ itemId }: { listId: string; itemId: string }) => {
      persistedTasks = persistedTasks.filter((task) => task.id !== itemId)
      return { data: undefined, error: null }
    },
  )
}

function configureMemoryRepositories() {
  persistedLists = []
  persistedTasks = []
  configureListRepositoryMocks()
  configureTaskRepositoryMocks()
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
  configureMemoryRepositories()
})

describe('AppRouter authentication integration', () => {
  it("loads the user's lists and signs out via the auth contract", async () => {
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
})

describe('AppRouter list repository integration', () => {
  it('creates, selects, renames and deletes lists via repositories', async () => {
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

describe('AppRouter task repository integration', () => {
  it('persists task CRUD via repositories and refreshes open counts', async () => {
    const user = userEvent.setup()
    const view = renderWorkspace()

    await screen.findByRole('heading', { name: 'No lists created yet' })
    await user.click(screen.getByRole('button', { name: '+ New list' }))

    const createDialog = screen.getByRole('dialog', { name: 'Create new list' })
    await user.type(within(createDialog).getByLabelText('List name'), 'Work')
    await user.click(within(createDialog).getByRole('button', { name: 'Create list' }))

    expect(await screen.findByRole('heading', { name: 'Work' })).toBeVisible()
    expect(await screen.findByText('No tasks in this list yet')).toBeVisible()
    expect(repositoryMocks.getTodoItems).toHaveBeenCalledWith({ listId: 'list-1' })

    await user.type(screen.getByLabelText('Add a task'), 'Draft project outline')
    await user.click(screen.getByRole('button', { name: 'Add task' }))
    expect(await screen.findByText('Draft project outline')).toBeVisible()
    expect(screen.getByText('1 open task')).toBeVisible()
    expect(repositoryMocks.createTodoItem).toHaveBeenCalledWith({
      listId: 'list-1',
      text: 'Draft project outline',
    })

    await user.click(
      screen.getByRole('checkbox', { name: 'Mark "Draft project outline" as complete' }),
    )
    await waitFor(() => expect(screen.getByText('0 open tasks')).toBeVisible())
    expect(repositoryMocks.toggleTodoItem).toHaveBeenCalledWith({
      listId: 'list-1',
      itemId: 'task-1',
      isDone: true,
    })

    await user.click(
      screen.getByRole('checkbox', { name: 'Reopen "Draft project outline"' }),
    )
    await waitFor(() => expect(screen.getByText('1 open task')).toBeVisible())

    await user.click(screen.getByRole('button', { name: 'Edit "Draft project outline"' }))
    const editInput = screen.getByLabelText('Edit task description')
    await user.clear(editInput)
    await user.type(editInput, 'Finalize project outline')
    await user.click(screen.getByRole('button', { name: 'Save task' }))
    expect(await screen.findByText('Finalize project outline')).toBeVisible()
    expect(repositoryMocks.editTodoItem).toHaveBeenCalledWith({
      listId: 'list-1',
      itemId: 'task-1',
      text: 'Finalize project outline',
    })

    await user.click(
      screen.getByRole('button', { name: 'Delete "Finalize project outline"' }),
    )
    const deleteDialog = screen.getByRole('dialog', { name: 'Delete task?' })
    await user.click(within(deleteDialog).getByRole('button', { name: 'Delete task' }))
    await waitFor(() => {
      expect(screen.queryByText('Finalize project outline')).not.toBeInTheDocument()
    })
    expect(repositoryMocks.deleteTodoItem).toHaveBeenCalledWith({
      listId: 'list-1',
      itemId: 'task-1',
    })
    expect(screen.getByText('0 open tasks')).toBeVisible()

    await user.type(screen.getByLabelText('Add a task'), 'Survive refresh')
    await user.click(screen.getByRole('button', { name: 'Add task' }))
    expect(await screen.findByText('Survive refresh')).toBeVisible()

    view.unmount()
    renderWorkspace()
    expect(await screen.findByText('Survive refresh')).toBeVisible()
    expect(screen.getByText('1 open task')).toBeVisible()
  })
})
