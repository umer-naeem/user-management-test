import { useCallback, useState } from 'react'
import { Alert } from '../../components/ui/Alert'
import { Button } from '../../components/ui/Button'
import { ConfirmDialog } from '../../components/ui/ConfirmDialog'
import { EmptyState } from '../../components/ui/EmptyState'
import { Spinner } from '../../components/ui/Spinner'
import { Toast } from '../../components/ui/Toast'
import { useDeleteUser, useUsers } from '../../hooks/useUsers'
import type { User } from '../../types/user'
import { fullName } from '../../utils/format'
import { UserFormModal } from './UserFormModal'
import { UserTable, UserTableSkeleton } from './UserTable'

type FormState = { open: false } | { open: true; user: User | null }

export function UsersPage() {
  const users = useUsers()
  const deleteUser = useDeleteUser()

  // UI state is local: which dialog is open and for whom.
  const [form, setForm] = useState<FormState>({ open: false })
  const [toDelete, setToDelete] = useState<User | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const dismissToast = useCallback(() => setToast(null), [])

  const openCreate = () => setForm({ open: true, user: null })
  const openEdit = (user: User) => setForm({ open: true, user })
  const closeForm = () => setForm({ open: false })

  const closeDelete = () => {
    setToDelete(null)
    deleteUser.reset()
  }

  const confirmDelete = () => {
    if (!toDelete) return
    const name = fullName(toDelete)
    deleteUser.mutate(toDelete.id, {
      onSuccess: () => {
        setToDelete(null)
        setToast(`${name} was deleted.`)
      },
    })
  }

  const count = users.data?.length

  return (
    <div className="page">
      <header className="page__header">
        <div>
          <h1 className="page__title">Users</h1>
          <p className="page__subtitle">
            {count === undefined ? 'Manage the people in your directory.' : `${count} ${count === 1 ? 'user' : 'users'}`}
            {users.isFetching && !users.isPending && (
              <span className="page__refreshing">
                <Spinner size="sm" label="Refreshing" />
              </span>
            )}
          </p>
        </div>
        <Button variant="primary" onClick={openCreate}>
          New user
        </Button>
      </header>

      <main className="card">
        {users.isPending ? (
          <UserTableSkeleton />
        ) : users.isError ? (
          <div className="card__pad">
            <Alert
              tone="error"
              title="Could not load users"
              action={
                <Button size="sm" onClick={() => users.refetch()} loading={users.isFetching}>
                  Try again
                </Button>
              }
            >
              {users.error.message}
            </Alert>
          </div>
        ) : users.data.length === 0 ? (
          <EmptyState
            title="No users yet"
            description="Create the first user to get started."
            action={
              <Button variant="primary" onClick={openCreate}>
                New user
              </Button>
            }
          />
        ) : (
          <UserTable users={users.data} onEdit={openEdit} onDelete={setToDelete} />
        )}
      </main>

      <UserFormModal
        open={form.open}
        user={form.open ? form.user : null}
        onClose={closeForm}
        onSaved={(user, mode) => {
          closeForm()
          setToast(`${fullName(user)} was ${mode}.`)
        }}
      />

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete user?"
        confirmLabel="Delete"
        loading={deleteUser.isPending}
        error={deleteUser.error?.message}
        onConfirm={confirmDelete}
        onCancel={closeDelete}
      >
        {toDelete && (
          <p>
            <strong>{fullName(toDelete)}</strong>{' '}
            ({toDelete.email}) will be permanently removed. This can’t be undone.
          </p>
        )}
      </ConfirmDialog>

      <Toast message={toast} onDismiss={dismissToast} />
    </div>
  )
}
