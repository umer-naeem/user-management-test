import type { ButtonHTMLAttributes } from 'react'
import { Button } from './Button'

interface ModalActionsProps {
  onCancel: () => void
  confirmLabel: string
  confirmVariant?: 'primary' | 'danger'
  /** Disables Cancel and shows a spinner on the confirm button. */
  busy?: boolean
  /** Extra props for the confirm button, e.g. `{ type: 'submit', form: id }` or `{ onClick }`. */
  confirmProps?: ButtonHTMLAttributes<HTMLButtonElement>
}

/** The standard Cancel / Confirm footer shared by every dialog. */
export function ModalActions({
  onCancel,
  confirmLabel,
  confirmVariant = 'primary',
  busy = false,
  confirmProps,
}: ModalActionsProps) {
  return (
    <>
      <Button onClick={onCancel} disabled={busy}>
        Cancel
      </Button>
      <Button variant={confirmVariant} loading={busy} {...confirmProps}>
        {confirmLabel}
      </Button>
    </>
  )
}
