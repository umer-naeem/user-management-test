import type { User } from '../types/user'

/** "male" → "Male" */
export const capitalise = (value: string): string => value.charAt(0).toUpperCase() + value.slice(1)

/** "Ana García" */
export const fullName = (user: Pick<User, 'first_name' | 'last_name'>): string =>
  `${user.first_name} ${user.last_name}`
