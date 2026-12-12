import { z } from 'zod'
import { GENDERS } from '../../types/user'
import type { Gender, User, UserInput } from '../../types/user'

/**
 * Client-side rules mirror the server's (App\Validation\UserRules) for fast
 * feedback. The server stays the source of truth: its 422 errors are shown too.
 *
 * Form values are kept as strings (that's what inputs produce) and converted
 * to the API shape in `toUserInput`.
 */
export const userFormSchema = z.object({
  first_name: z.string().trim().min(1, 'First name is required').max(100, 'Max 100 characters'),
  last_name: z.string().trim().min(1, 'Last name is required').max(100, 'Max 100 characters'),
  email: z
    .string()
    .trim()
    .min(1, 'Email is required')
    .max(255, 'Max 255 characters')
    .pipe(z.email('Enter a valid email address')),
  gender: z
    .string()
    .refine((v): v is Gender => (GENDERS as readonly string[]).includes(v), { message: 'Select a gender' }),
  telephone: z
    .string()
    .trim()
    .refine((v) => v === '' || /^\+?[0-9\s\-()]{7,30}$/.test(v), {
      message: 'Use 7–30 digits; spaces, dashes, parentheses and a leading + are allowed',
    }),
  age: z
    .string()
    .trim()
    .min(1, 'Age is required')
    .regex(/^\d+$/, 'Age must be a whole number')
    .refine((v) => Number(v) >= 1 && Number(v) <= 120, { message: 'Age must be between 1 and 120' }),
})

/** What the form holds: all strings (`gender` is '' until the user picks one). */
export type UserFormValues = z.input<typeof userFormSchema>
export type ValidUserForm = z.output<typeof userFormSchema>

export const emptyUserForm: UserFormValues = {
  first_name: '',
  last_name: '',
  email: '',
  gender: '',
  telephone: '',
  age: '',
}

export function toFormValues(user: User): UserFormValues {
  return {
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    gender: user.gender,
    telephone: user.telephone ?? '',
    age: String(user.age),
  }
}

export function toUserInput(values: ValidUserForm): UserInput {
  return {
    first_name: values.first_name,
    last_name: values.last_name,
    email: values.email.toLowerCase(),
    gender: values.gender as Gender,
    telephone: values.telephone === '' ? null : values.telephone,
    age: Number(values.age),
  }
}
