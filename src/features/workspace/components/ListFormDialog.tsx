import { useId, useState } from 'react'
import type { FormEvent } from 'react'
import type { WorkspaceMutationResult } from '../types'
import { MAX_LIST_NAME_LENGTH, validateListName } from '../validation'
import { ModalDialog } from '../../../shared/components/ModalDialog'
import { Notice } from '../../../shared/components/Notice'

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
    <div className="dialog-actions">
      <button
        className="btn btn-secondary"
        disabled={isSubmitting}
        onClick={onClose}
        type="button"
      >
        Cancel
      </button>
      <button className="btn btn-primary" disabled={isSubmitting} type="submit">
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
          <label className="field-label" htmlFor={inputId}>
            List name
          </label>
          <input
            aria-describedby={error ? `${errorId} ${hintId}` : hintId}
            aria-invalid={Boolean(error)}
            className="field"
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
          <p className="field-hint" id={hintId}>
            Up to {MAX_LIST_NAME_LENGTH} characters.
          </p>
          {error && (
            <Notice className="mt-3" id={errorId} role="alert" tone="danger">
              {error}
            </Notice>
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
