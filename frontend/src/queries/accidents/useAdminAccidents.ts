import type { Accident, AccidentStatus } from "@/types"
import { keepPreviousData, useQuery } from "@tanstack/react-query"
import { accidentKeys } from "@/queries/accidents/accidentKeys"
import { privateApi } from "@/api/axios"

export function useAdminAccidents(
  status?: AccidentStatus,
  limit = 100,
  enabled = true
) {
  return useQuery({
    queryKey: accidentKeys.adminQueue(status ?? 'all', limit),
    queryFn: async () => {
      const { data } = await privateApi.get<Accident[]>('/api/admin/accidents/', {
        params: { ...(status ? { status } : {}), limit },
      })
      return data
    },
    placeholderData: keepPreviousData,
    enabled,
  })
}