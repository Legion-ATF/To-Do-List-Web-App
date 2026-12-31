export interface TodoList {
  id: string
  ownerId: string
  name: string
  createdAt: string
  updatedAt: string
}

export interface TodoItem {
  id: string
  listId: string
  text: string
  isDone: boolean
  position: number
  /** Date-only, YYYY-MM-DD. */
  dueDate: string | null
  createdAt: string
  updatedAt: string
}

export interface TodoListWithOpenItemCount extends TodoList {
  openItemCount: number
}
