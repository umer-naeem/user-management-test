import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '../../api/client'
import { UserForm } from './UserForm'
import { emptyUserForm } from './userSchema'

function renderForm(onSubmit = vi.fn().mockResolvedValue(undefined)) {
  render(
    <>
      <UserForm formId="test-form" defaultValues={emptyUserForm} onSubmit={onSubmit} />
      <button type="submit" form="test-form">
        Save
      </button>
    </>,
  )
  return { onSubmit, user: userEvent.setup() }
}

async function fillValid(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText(/first name/i), 'Laura')
  await user.type(screen.getByLabelText(/last name/i), 'Pérez')
  await user.type(screen.getByLabelText(/email/i), 'Laura@Example.com')
  await user.selectOptions(screen.getByLabelText(/gender/i), 'female')
  await user.type(screen.getByLabelText(/age/i), '34')
}

describe('UserForm', () => {
  it('shows client-side errors and does not submit invalid data', async () => {
    const { onSubmit, user } = renderForm()

    await user.type(screen.getByLabelText(/email/i), 'not-an-email')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('First name is required')).toBeInTheDocument()
    expect(screen.getByText('Last name is required')).toBeInTheDocument()
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument()
    expect(screen.getByText('Select a gender')).toBeInTheDocument()
    expect(screen.getByText('Age is required')).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toHaveAttribute('aria-invalid', 'true')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits the API shape: lower-cased email, numeric age, empty telephone as null', async () => {
    const { onSubmit, user } = renderForm()

    await fillValid(user)
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(onSubmit).toHaveBeenCalledWith({
      first_name: 'Laura',
      last_name: 'Pérez',
      email: 'laura@example.com',
      gender: 'female',
      telephone: null,
      age: 34,
    })
  })

  it('maps a server 422 onto the matching field', async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValue(new ApiError(422, 'The given data was invalid.', { email: 'This email is already registered.' }))
    const { user } = renderForm(onSubmit)

    await fillValid(user)
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByText('This email is already registered.')).toBeInTheDocument()
    expect(screen.getByLabelText(/email/i)).toHaveAttribute('aria-invalid', 'true')
  })
})
