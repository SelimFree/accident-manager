import { useMutation, useQueryClient } from '@tanstack/react-query'
import { privateApi } from '@/api/axios'
import { accidentKeys } from '@/queries/accidents/accidentKeys'
import type { Accident, AccidentStatus } from '@/types'

interface UpdateStatusPayload {
  id: string
  status: AccidentStatus
}

export function useUpdateAccidentStatus() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, status }: UpdateStatusPayload) => {
      const { data } = await privateApi.patch<Accident>(
        `/api/admin/accidents/${id}/status`,
        { status }
      )
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: accidentKeys.all })
    },
  })
}