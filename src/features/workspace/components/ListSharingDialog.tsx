import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import { ModalDialog } from '../../../shared/components/ModalDialog'
import { useListSharing } from '../hooks/useListSharing'
import type { WorkspaceListItem } from '../types'

interface ListSharingDialogProps {
  list: WorkspaceListItem
  currentUserId: string
  onClose: () => void
  onLeft: () => void
}

type Sharing = ReturnType<typeof useListSharing>

const primaryButton =
  'min-h-10 rounded-xl bg-emerald-950 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50'
const dangerButton =
  'min-h-9 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-50'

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
        <label className="block text-sm font-medium text-slate-800" htmlFor={inputId}>
          Email of the person to add
        </label>
        <div className="flex gap-2">
          <input
            className="min-h-10 min-w-0 flex-1 rounded-xl border border-stone-300 bg-white px-3 text-sm text-slate-900"
            id={inputId}
            onChange={(event) => setEmail(event.target.value)}
            required
            type="email"
            value={email}
          />
          <button className={primaryButton} disabled={sharing.isBusy} type="submit">
            Share
          </button>
        </div>
      </form>

      {sharing.members.length === 0 ? (
        <p className="text-sm text-slate-600">Only you can see this list.</p>
      ) : (
        <ul aria-label="People with access" className="space-y-2">
          {sharing.members.map((member) => (
            <li className="flex items-center justify-between gap-2" key={member.userId}>
              <span className="min-w-0 break-all text-sm text-slate-800">
                {member.email}
              </span>
              <button
                aria-label={`Remove ${member.email}`}
                className={dangerButton}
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
            className={dangerButton}
            disabled={sharing.isBusy}
            onClick={() => void handleLeave()}
            type="button"
          >
            Leave list
          </button>
        )}
        {sharing.error && (
          <p className="text-sm text-rose-800" role="alert">
            {sharing.error}
          </p>
        )}
        {sharing.notice && (
          <p className="text-sm text-emerald-900" role="status">
            {sharing.notice}
          </p>
        )}
      </div>
    </ModalDialog>
  )
}
