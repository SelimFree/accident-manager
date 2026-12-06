import { useInfiniteQuery } from "@tanstack/react-query"
import { privateApi, publicApi } from "@/api/axios"
import { useAuthStore } from "@/stores/authStore"
import { commentKeys } from "@/queries/comments/commentKeys"
import type { Comment } from "@/types"

export const COMMENTS_PAGE_SIZE = 20

export function useAccidentComments(accidentId: string, enabled = true) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)

  return useInfiniteQuery({
    queryKey: commentKeys.list(accidentId),
    queryFn: async ({ pageParam }) => {
      // Authenticated viewers send their token so they can read comments on their own pending reports.
      const api = isAuthenticated ? privateApi : publicApi
      const { data } = await api.get<Comment[]>(`/api/accidents/${accidentId}/comments`, {
        params: { limit: COMMENTS_PAGE_SIZE, offset: pageParam },
      })
      return data
    },
    initialPageParam: 0,
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length < COMMENTS_PAGE_SIZE ? undefined : allPages.length * COMMENTS_PAGE_SIZE,
    enabled,
  })
}
