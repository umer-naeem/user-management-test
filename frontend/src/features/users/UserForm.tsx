import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { ApiError } from '../../api/client'
import { Alert } from '../../components/ui/Alert'
import { FormField } from '../../components/ui/FormField'
import { GENDERS } from '../../types/user'
import type { UserInput } from '../../types/user'
import { capitalise } from '../../utils/format'
import { toUserInput, userFormSchema } from './userSchema'
import type { UserFormValues, ValidUserForm } from './userSchema'

interface UserFormProps {
  /** Lets a submit button outside the <form> (e.g. in a modal footer) submit it. */
  formId: string
  defaultValues: UserFormValues
  onSubmit: (input: UserInput) => Promise<unknown>
}

/** Field names come from the schema, so the list is defined once. */
const FIELDS = userFormSchema.keyof().options

/**
 * Presentational create/edit form. Validates on the client with the shared
 * zod schema, and maps a server 422 back onto the matching fields.
 */
export function UserForm({ formId, defaultValues, onSubmit }: UserFormProps) {
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<UserFormValues, unknown, ValidUserForm>({
    resolver: zodResolver(userFormSchema),
    defaultValues,
    mode: 'onTouched',
  })

  const submit = handleSubmit(async (values) => {
    setFormError(null)
    try {
      await onSubmit(toUserInput(values))
    } catch (error) {
      if (error instanceof ApiError && error.isValidation) {
        let mapped = false
        for (const field of FIELDS) {
          const message = error.fieldErrors[field]
          if (message) {
            setError(field, { type: 'server', message }, { shouldFocus: !mapped })
            mapped = true
          }
        }
        if (!mapped) setFormError(error.message)
        return
      }
      setFormError(error instanceof Error ? error.message : 'Something went wrong. Please try again.')
    }
  })

  return (
    <form id={formId} className="user-form" onSubmit={submit} noValidate>
      {formError && <Alert tone="error" title="Could not save the user">{formError}</Alert>}

      <div className="user-form__grid">
        <FormField label="First name" required error={errors.first_name?.message}>
          <input type="text" autoComplete="given-name" autoFocus {...register('first_name')} />
        </FormField>

        <FormField label="Last name" required error={errors.last_name?.message}>
          <input type="text" autoComplete="family-name" {...register('last_name')} />
        </FormField>

        <div className="user-form__full">
          <FormField label="Email" required error={errors.email?.message}>
            <input type="email" autoComplete="email" inputMode="email" {...register('email')} />
          </FormField>
        </div>

        <FormField label="Gender" required error={errors.gender?.message}>
          <select {...register('gender')}>
            <option value="" disabled>
              Select…
            </option>
            {GENDERS.map((g) => (
              <option key={g} value={g}>
                {capitalise(g)}
              </option>
            ))}
          </select>
        </FormField>

        <FormField label="Age" required error={errors.age?.message}>
          <input type="number" inputMode="numeric" min={1} max={120} step={1} {...register('age')} />
        </FormField>

        <div className="user-form__full">
          <FormField label="Telephone" error={errors.telephone?.message} hint="e.g. +57 300 123 4567">
            <input type="tel" autoComplete="tel" {...register('telephone')} />
          </FormField>
        </div>
      </div>
    </form>
  )
}
