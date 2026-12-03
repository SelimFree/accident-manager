import { useMemo } from 'react'
import { usePublicAccidents } from '@/queries/accidents/usePublicAccidents'
import { useMyAccidents } from '@/queries/accidents/useMyAccidents'
import { useAdminAccidents } from '@/queries/accidents/useAdminAccidents'
import { useAuthStore } from '@/stores/authStore'
import { useMapStore } from '@/stores/mapStore'
import type { Accident } from '@/types'
import { useHasRole } from '@/hooks/useHasRole'

export function useFilteredAccidents() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const isAdmin = useHasRole("admin")
  const filters = useMapStore((state) => state.filters)
  const activeCategories = useMapStore((state) => state.categories)
  const activeSeverities = useMapStore((state) => state.severities)

  const {
    data: publicAccidents = [],
    isPending: isPublicPending,
    isError: isPublicError,
  } = usePublicAccidents(filters)

  const { data: myAccidents = [] } = useMyAccidents(isAuthenticated)
  const { data: adminAccidents = [] } = useAdminAccidents(undefined, 200, isAdmin)
  const filteredAccidents = useMemo(() => {
    const uniqueAccidents = new Map<string, Accident>()
    publicAccidents.forEach((acc) => uniqueAccidents.set(acc.id, acc))
    myAccidents.forEach((acc) => uniqueAccidents.set(acc.id, acc))
    adminAccidents.forEach((acc) => uniqueAccidents.set(acc.id, acc))

    return Array.from(uniqueAccidents.values()).filter(
      (incident) =>
        activeCategories.includes(incident.category) &&
        activeSeverities.includes(incident.severity)
    )
  }, [publicAccidents, myAccidents, adminAccidents, activeCategories, activeSeverities])

  return {
    accidents: filteredAccidents,
    isInitialLoad: isPublicPending && publicAccidents.length === 0,
    isError: isPublicError,
  }
}