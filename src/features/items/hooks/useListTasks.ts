import { useCallback, useEffect, useState } from 'react'
import type { TaskItem, TaskListStatus, TaskMutationResult } from '../types'
import {
  clearCompletedTodoItems,
  createTodoItem,
  deleteTodoItem,
  editTodoItem,
  getTodoItems,
  reorderTodoItems,
  toggleTodoItem,
} from '../../../repositories/todoItemRepository'

export function useListTasks(listId: string, onListsChanged: () => Promise<unknown>) {
  const [tasks, setTasks] = useState<TaskItem[]>([])
  const [status, setStatus] = useState<TaskListStatus>('loading')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const fetchTasks = useCallback(() => getTodoItems({ listId: listId }), [listId])

  const applyTaskResult = useCallback(
    (result: Awaited<ReturnType<typeof getTodoItems>>) => {
      if (result.error) {
        setTasks([])
        setErrorMessage(result.error.message)
        setStatus('error')
        return
      }

      setTasks(
        result.data.map((item) => ({
          id: item.id,
          text: item.text,
          isDone: item.isDone,
          dueDate: item.dueDate,
          createdAt: item.createdAt,
        })),
      )
      setErrorMessage(null)
      setStatus('ready')
    },
    [],
  )

  const reloadTasks = useCallback(async () => {
    setStatus('loading')
    const result = await fetchTasks()
    applyTaskResult(result)
  }, [applyTaskResult, fetchTasks])

  useEffect(() => {
    let isActive = true

    void fetchTasks().then((result) => {
      if (isActive) applyTaskResult(result)
    })

    return () => {
      isActive = false
    }
  }, [applyTaskResult, fetchTasks])

  /** Runs a write, then re-reads tasks and open counts from the server. */
  const refresh = async () => applyTaskResult(await fetchTasks())

  async function mutate(
    write: PromiseLike<{ error: { message: string } | null }>,
  ): Promise<TaskMutationResult> {
    const { error } = await write
    if (error) return { error: error.message }

    await Promise.all([refresh(), onListsChanged()])
    return { error: null }
  }

  return {
    tasks,
    status,
    errorMessage,
    reloadTasks,
    handleCreateTask: (text: string, dueDate?: string) =>
      mutate(createTodoItem({ listId, text, ...(dueDate && { dueDate }) })),
    handleEditTask: (itemId: string, text: string, dueDate?: string | null) =>
      mutate(
        editTodoItem({
          listId,
          itemId,
          text,
          ...(dueDate !== undefined && { dueDate }),
        }),
      ),
    handleToggleTask: (itemId: string, isDone: boolean) =>
      mutate(toggleTodoItem({ listId, itemId, isDone })),
    handleDeleteTask: (itemId: string) => mutate(deleteTodoItem({ listId, itemId })),
    handleReorderTasks: async (itemIds: string[]) => {
      // Show the new order immediately; a failed save re-reads the server order.
      setTasks((current) =>
        itemIds.flatMap((id) => current.filter((task) => task.id === id)),
      )
      const result = await mutate(reorderTodoItems({ listId, itemIds }))
      if (result.error) await refresh()
      return result
    },
    handleClearCompletedTasks: () => mutate(clearCompletedTodoItems({ listId })),
  }
}
