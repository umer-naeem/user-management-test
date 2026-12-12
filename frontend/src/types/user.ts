export const GENDERS = ['male', 'female', 'other'] as const

export type Gender = (typeof GENDERS)[number]

/** A user as returned by the API. */
export interface User {
  id: number
  first_name: string
  last_name: string
  email: string
  gender: Gender
  telephone: string | null
  age: number
  created_at: string | null
  updated_at: string | null
}

/** The body sent to POST /users and PUT /users/{id}. */
export type UserInput = Pick<User, 'first_name' | 'last_name' | 'email' | 'gender' | 'telephone' | 'age'>

/** Field-level validation errors as returned by the API (HTTP 422). */
export type FieldErrors = Partial<Record<keyof UserInput, string>>
