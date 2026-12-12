import type { User, UserInput } from '../types/user'
import { request } from './client'

interface Envelope<T> {
  data: T
}

export const usersApi = {
  list: (signal?: AbortSignal) =>
    request<Envelope<User[]>>('/users', { signal }).then((r) => r.data),

  get: (id: number, signal?: AbortSignal) =>
    request<Envelope<User>>(`/users/${id}`, { signal }).then((r) => r.data),

  create: (input: UserInput) =>
    request<Envelope<User>>('/users', { method: 'POST', body: input }).then((r) => r.data),

  update: (id: number, input: UserInput) =>
    request<Envelope<User>>(`/users/${id}`, { method: 'PUT', body: input }).then((r) => r.data),

  remove: (id: number) => request<void>(`/users/${id}`, { method: 'DELETE' }),
}
