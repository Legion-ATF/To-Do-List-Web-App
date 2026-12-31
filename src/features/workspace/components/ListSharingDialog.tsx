import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { ModalDialog } from '../../../shared/components/ModalDialog'
import { Notice } from '../../../shared/components/Notice'
import { useListSharing } from '../hooks/useListSharing'
import type { WorkspaceListItem } from '../types'

interface ListSharingDialogProps {
  list: WorkspaceListItem
  currentUserId: string
  onClose: () => void
  onLeft: () => void
}

type Sharing = ReturnType<typeof useListSharing>

function OwnerSharing({ sharing }: { sharing: Sharing }) {
  const inputId = useId()
  const [email, setEmail] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (email.trim() && (await sharing.invite(email))) setEmail('')
  }

  return (
    <div className="space-y-4">
      <form className="space-y-2" onSubmit={(e) => void handleSubmit(e)}>
        <label className="field-label" htmlFor={inputId}>
          Email of the person to add
        </label>
        <div className="flex gap-2">
          <input
            className="field flex-1"
            id={inputId}
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />
          <button
            className="btn btn-primary min-h-11"
            disabled={sharing.isBusy}
            type="submit"
          >
            Share
          </button>
        </div>
      </form>

      {sharing.members.length === 0 ? (
        <p className="text-muted text-sm">Only you can see this list.</p>
      ) : (
        <ul aria-label="People with access" className="divide-rule divide-y">
          {sharing.members.map((member) => (
            <li
              className="flex items-center justify-between gap-2 py-1.5"
              key={member.userId}
            >
              <span className="min-w-0 text-sm break-all">{member.email}</span>
              <button
                aria-label={`Remove ${member.email}`}
                className="btn btn-quiet-danger"
                disabled={sharing.isBusy}
                onClick={() => void sharing.remove(member)}
                type="button"
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function ListSharingDialog({
  list,
  currentUserId,
  onClose,
  onLeft,
}: ListSharingDialogProps) {
  const isOwner = !list.isSharedWithMe
  const sharing = useListSharing(list.id, isOwner)

  async function handleLeave() {
    if (await sharing.leave(currentUserId)) onLeft()
  }

  return (
    <ModalDialog
      description={
        isOwner
          ? 'People you add can view and edit its tasks.'
          : 'This list was shared with you.'
      }
      isOpen
      onClose={onClose}
      title={`Sharing “${list.name}”`}
    >
      <div className="space-y-3">
        {isOwner ? (
          <OwnerSharing sharing={sharing} />
        ) : (
          <button
            className="btn btn-danger"
            disabled={sharing.isBusy}
            onClick={() => void handleLeave()}
            type="button"
          >
            Leave list
          </button>
        )}
        {sharing.error && (
          <Notice role="alert" tone="danger">
            {sharing.error}
          </Notice>
        )}
        {sharing.notice && (
          <Notice role="status" tone="success">
            {sharing.notice}
          </Notice>
        )}
      </div>
    </ModalDialog>
  )
}
