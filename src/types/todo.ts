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
  createdAt: string
  updatedAt: string
}

export interface TodoListWithOpenItemCount extends TodoList {
  openItemCount: number
}
