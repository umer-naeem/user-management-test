import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { QueryClient } from '@tanstack/react-query'
import { usersApi } from '../api/users'
import type { User, UserInput } from '../types/user'

/** Query keys in one place so invalidation can't drift out of sync. */
export const userKeys = {
  all: ['users'] as const,
  list: () => [...userKeys.all, 'list'] as const,
  detail: (id: number) => [...userKeys.all, 'detail', id] as const,
}

/**
 * Shared post-mutation step: apply the server's answer to the cached list right away,
 * then refetch in the background so ordering and other people's changes are picked up.
 */
function syncList(queryClient: QueryClient, update: (users: User[]) => User[]) {
  queryClient.setQueryData<User[]>(userKeys.list(), (old) => (old ? update(old) : old))
  return queryClient.invalidateQueries({ queryKey: userKeys.list() })
}

/**
 * The user list. TanStack Query caches it, dedupes concurrent fetches, and
 * passes an AbortSignal so a superseded request is cancelled instead of
 * overwriting newer data when it finally resolves.
 */
export function useUsers() {
  return useQuery({
    queryKey: userKeys.list(),
    queryFn: ({ signal }) => usersApi.list(signal),
  })
}

export function useCreateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: UserInput) => usersApi.create(input),
    onSuccess: (created) => syncList(queryClient, (users) => [...users, created]),
  })
}

export function useUpdateUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UserInput }) => usersApi.update(id, input),
    onSuccess: (updated) => {
      queryClient.setQueryData(userKeys.detail(updated.id), updated)
      return syncList(queryClient, (users) => users.map((u) => (u.id === updated.id ? updated : u)))
    },
  })
}

export function useDeleteUser() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: number) => usersApi.remove(id),
    onSuccess: (_void, id) => {
      queryClient.removeQueries({ queryKey: userKeys.detail(id) })
      return syncList(queryClient, (users) => users.filter((u) => u.id !== id))
    },
  })
}
