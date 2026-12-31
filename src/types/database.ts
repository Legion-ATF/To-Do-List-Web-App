export interface Database {
  public: {
    Tables: {
      todo_lists: {
        Row: {
          id: string
          owner_id: string
          name: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          owner_id?: string
          name: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          owner_id?: string
          name?: string
          created_at?: string
          updated_at?: string
        }
        Relationships: []
      }
      todo_list_members: {
        Row: { list_id: string; user_id: string; email: string; created_at: string }
        Insert: never
        Update: never
        Relationships: []
      }
      todo_items: {
        Row: {
          id: string
          list_id: string
          text: string
          is_done: boolean
          position: number
          due_date: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          list_id: string
          text: string
          is_done?: boolean
          position?: number
          due_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          list_id?: string
          text?: string
          is_done?: boolean
          position?: number
          due_date?: string | null
          created_at?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: 'todo_items_list_id_fkey'
            columns: ['list_id']
            isOneToOne: false
            referencedRelation: 'todo_lists'
            referencedColumns: ['id']
          },
        ]
      }
    }
    Views: Record<string, never>
    Functions: {
      share_todo_list: {
        Args: { p_list_id: string; p_email: string }
        Returns: string
      }
      reorder_todo_items: {
        Args: { p_list_id: string; p_item_ids: string[] }
        Returns: undefined
      }
    }
    Enums: Record<string, never>
    CompositeTypes: Record<string, never>
  }
}
