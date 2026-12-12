import { useId } from 'react'
import { Modal } from '../../components/ui/Modal'
import { ModalActions } from '../../components/ui/ModalActions'
import { useCreateUser, useUpdateUser } from '../../hooks/useUsers'
import type { User, UserInput } from '../../types/user'
import { fullName } from '../../utils/format'
import { UserForm } from './UserForm'
import { emptyUserForm, toFormValues } from './userSchema'

interface UserFormModalProps {
  open: boolean
  /** null → create mode; a user → edit mode. */
  user: User | null
  onClose: () => void
  onSaved: (user: User, mode: 'created' | 'updated') => void
}

/** Container: chooses create vs update and wires the form to the API. */
export function UserFormModal({ open, user, onClose, onSaved }: UserFormModalProps) {
  const formId = useId()
  const createUser = useCreateUser()
  const updateUser = useUpdateUser()
  const isEdit = user !== null
  const saving = createUser.isPending || updateUser.isPending

  const handleSubmit = async (input: UserInput) => {
    if (isEdit) {
      const saved = await updateUser.mutateAsync({ id: user.id, input })
      onSaved(saved, 'updated')
    } else {
      const saved = await createUser.mutateAsync(input)
      onSaved(saved, 'created')
    }
  }

  return (
    <Modal
      open={open}
      title={isEdit ? `Edit ${fullName(user)}` : 'New user'}
      onClose={onClose}
      dismissible={!saving}
      footer={
        <ModalActions
          onCancel={onClose}
          confirmLabel={isEdit ? 'Save changes' : 'Create user'}
          busy={saving}
          confirmProps={{ type: 'submit', form: formId }}
        />
      }
    >
      {/* key remounts the form so each open starts from fresh values */}
      <UserForm
        key={user?.id ?? 'new'}
        formId={formId}
        defaultValues={user ? toFormValues(user) : emptyUserForm}
        onSubmit={handleSubmit}
      />
    </Modal>
  )
}
