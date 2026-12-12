import { Button } from '../../components/ui/Button'
import type { User } from '../../types/user'
import { capitalise, fullName } from '../../utils/format'

interface UserTableProps {
  users: User[]
  onEdit: (user: User) => void
  onDelete: (user: User) => void
}

export function UserTable({ users, onEdit, onDelete }: UserTableProps) {
  return (
    <div className="table-wrap">
      <table className="table">
        <caption className="sr-only">Users</caption>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Email</th>
            <th scope="col">Gender</th>
            <th scope="col">Telephone</th>
            <th scope="col" className="table__num">
              Age
            </th>
            <th scope="col" className="table__actions">
              <span className="sr-only">Actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const name = fullName(user)
            return (
              <tr key={user.id}>
                <td data-label="Name">
                  <span className="table__name">{name}</span>
                </td>
                <td data-label="Email" className="table__email">
                  {user.email}
                </td>
                <td data-label="Gender">{capitalise(user.gender)}</td>
                <td data-label="Telephone" className={user.telephone ? '' : 'table__muted'}>
                  {user.telephone ?? '—'}
                </td>
                <td data-label="Age" className="table__num">
                  {user.age}
                </td>
                <td className="table__actions">
                  <Button size="sm" variant="ghost" onClick={() => onEdit(user)} aria-label={`Edit ${name}`}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="btn--ghost-danger"
                    onClick={() => onDelete(user)}
                    aria-label={`Delete ${name}`}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export function UserTableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="table-wrap" aria-busy="true" aria-label="Loading users">
      <table className="table">
        <tbody>
          {Array.from({ length: rows }, (_, i) => (
            <tr key={i} className="table__skeleton-row">
              {[40, 55, 20, 30, 10, 18].map((w, j) => (
                <td key={j}>
                  <span className="skeleton" style={{ width: `${w + ((i * 7) % 15)}%` }} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
