import { useCallback, useEffect, useState } from 'react'
import {
  getListMembers,
  removeListMember,
  shareTodoList,
  type ListMember,
} from '../../../repositories/todoListSharingRepository'

const shareMessages = {
  self: 'You already own this list.',
  user_not_found: 'No account was found for that email. Ask them to sign up first.',
}

export function useListSharing(listId: string, isOwner: boolean) {
  const [members, setMembers] = useState<ListMember[]>([])
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [isBusy, setIsBusy] = useState(false)

  const loadMembers = useCallback(async () => {
    const result = await getListMembers(listId)
    if (result.error) return setError(result.error.message)
    setMembers(result.data)
  }, [listId])

  useEffect(() => {
    if (!isOwner) return
    let isActive = true

    void getListMembers(listId).then((result) => {
      if (!isActive) return
      if (result.error) setError(result.error.message)
      else setMembers(result.data)
    })

    return () => {
      isActive = false
    }
  }, [isOwner, listId])

  async function run(action: () => Promise<string | null>) {
    if (isBusy) return false
    setIsBusy(true)
    setError(null)
    setNotice(null)
    const failure = await action()
    setError(failure)
    setIsBusy(false)
    return failure === null
  }

  const invite = (email: string) =>
    run(async () => {
      const result = await shareTodoList(listId, email)
      if (result.error) return result.error.message
      if (result.data !== 'shared') return shareMessages[result.data]

      await loadMembers()
      setNotice(`Shared with ${email.trim()}.`)
      return null
    })

  const remove = (member: ListMember) =>
    run(async () => {
      const result = await removeListMember(listId, member.userId)
      if (result.error) return result.error.message

      await loadMembers()
      setNotice(`${member.email} no longer has access.`)
      return null
    })

  const leave = (userId: string) =>
    run(async () => {
      const result = await removeListMember(listId, userId)
      return result.error?.message ?? null
    })

  return { members, error, notice, isBusy, invite, remove, leave }
}
