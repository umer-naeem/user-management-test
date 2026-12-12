import type { ReactNode } from 'react'
import { Alert } from './Alert'
import { ModalActions } from './ModalActions'
import { Modal } from './Modal'

interface ConfirmDialogProps {
  open: boolean
  title: string
  children: ReactNode
  confirmLabel?: string
  tone?: 'danger' | 'primary'
  loading?: boolean
  error?: string | null
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel = 'Confirm',
  tone = 'danger',
  loading = false,
  error,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  return (
    <Modal
      open={open}
      title={title}
      onClose={onCancel}
      size="sm"
      dismissible={!loading}
      footer={
        <ModalActions
          onCancel={onCancel}
          confirmLabel={confirmLabel}
          confirmVariant={tone}
          busy={loading}
          confirmProps={{ onClick: onConfirm, autoFocus: true }}
        />
      }
    >
      <div className="confirm__text">{children}</div>
      {error && <Alert tone="error">{error}</Alert>}
    </Modal>
  )
}
