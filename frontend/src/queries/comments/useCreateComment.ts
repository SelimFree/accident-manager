import { useMutation, useQueryClient } from "@tanstack/react-query"
import { privateApi } from "@/api/axios"
import { commentKeys } from "@/queries/comments/commentKeys"
import type { Comment } from "@/types"

export function useCreateComment(accidentId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (content: string) => {
      const { data } = await privateApi.post<Comment>(`/api/accidents/${accidentId}/comments`, { content })
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: commentKeys.list(accidentId) })
    },
  })
}
