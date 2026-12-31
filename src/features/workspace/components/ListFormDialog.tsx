import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import type { WorkspaceMutationResult } from '../types'
import { MAX_LIST_NAME_LENGTH, validateListName } from '../validation'
import { ModalDialog } from '../../../shared/components/ModalDialog'

interface ListFormDialogProps {
  mode: 'create' | 'rename'
  isOpen: boolean
  initialName?: string
  onClose: () => void
  onSubmit: (normalizedName: string) => Promise<WorkspaceMutationResult>
}

interface ListFormCopy {
  title: string
  description: string
  submitLabel: string
}

function getListFormCopy(mode: 'create' | 'rename', isSubmitting: boolean): ListFormCopy {
  if (mode === 'rename') {
    return {
      title: 'Rename list',
      description: 'Update the name shown in your workspace sidebar.',
      submitLabel: isSubmitting ? 'Saving changes…' : 'Save name',
    }
  }
  return {
    title: 'Create new list',
    description: 'Group related tasks into a dedicated list.',
    submitLabel: isSubmitting ? 'Creating list…' : 'Create list',
  }
}

function ListFormActions({
  isSubmitting,
  submitLabel,
  onClose,
}: {
  isSubmitting: boolean
  submitLabel: string
  onClose: () => void
}) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
      <button
        className="min-h-10 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-stone-100 disabled:opacity-50"
        disabled={isSubmitting}
        onClick={onClose}
        type="button"
      >
        Cancel
      </button>
      <button
        className="min-h-10 rounded-xl bg-emerald-950 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-900 disabled:opacity-50"
        disabled={isSubmitting}
        type="submit"
      >
        {submitLabel}
      </button>
    </div>
  )
}

export function ListFormDialog({
  mode,
  isOpen,
  initialName = '',
  onClose,
  onSubmit,
}: ListFormDialogProps) {
  const inputId = useId()
  const errorId = useId()
  const hintId = useId()
  const [name, setName] = useState(initialName)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const copy = getListFormCopy(mode, isSubmitting)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (isSubmitting) return
    const validation = validateListName(name, mode === 'rename' ? initialName : undefined)
    if (validation.error) {
      setError(validation.error)
      return
    }
    setError(null)
    setIsSubmitting(true)
    try {
      const result = await onSubmit(validation.normalizedName)
      if (result.error) {
        setError(result.error)
        return
      }
      onClose()
    } catch {
      setError(
        mode === 'rename'
          ? 'Unable to rename list. Please try again.'
          : 'Unable to create list. Please try again.',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <ModalDialog
      description={copy.description}
      isDismissDisabled={isSubmitting}
      isOpen={isOpen}
      onClose={onClose}
      title={copy.title}
    >
      <form className="space-y-4" noValidate onSubmit={(e) => void handleSubmit(e)}>
        <div>
          <label className="block text-sm font-medium text-slate-800" htmlFor={inputId}>
            List name
          </label>
          <input
            aria-describedby={error ? `${errorId} ${hintId}` : hintId}
            aria-invalid={Boolean(error)}
            className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 disabled:bg-stone-100"
            disabled={isSubmitting}
            id={inputId}
            maxLength={MAX_LIST_NAME_LENGTH + 10}
            onChange={(event) => {
              setName(event.target.value)
              if (error) setError(null)
            }}
            placeholder="e.g. Weekly groceries"
            type="text"
            value={name}
          />
          <p className="mt-1.5 text-xs text-slate-500" id={hintId}>
            Up to {MAX_LIST_NAME_LENGTH} characters.
          </p>
          {error && (
            <p
              className="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800"
              id={errorId}
              role="alert"
            >
              {error}
            </p>
          )}
        </div>
        <ListFormActions
          isSubmitting={isSubmitting}
          onClose={onClose}
          submitLabel={copy.submitLabel}
        />
      </form>
    </ModalDialog>
  )
}
