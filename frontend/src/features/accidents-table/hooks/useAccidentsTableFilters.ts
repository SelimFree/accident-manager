import { useMemo, useState } from 'react'
import type { Accident } from '@/types'

export function useAccidentsTableFilters(accidents: Accident[]) {
    const [search, setSearch] = useState('')
    const [categoryFilter, setCategoryFilter] = useState('all')
    const [severityFilter, setSeverityFilter] = useState('all')
    const [statusFilter, setStatusFilter] = useState('all')

    const filterOptions = useMemo(() => {
        const categories = Array.from(new Set(accidents.map((a) => a.category))).sort()
        const severities = Array.from(new Set(accidents.map((a) => a.severity))).sort()
        const statuses = Array.from(new Set(accidents.map((a) => a.status))).sort()
        return { categories, severities, statuses }
    }, [accidents])

    const hasActiveFilters =
        search.trim() !== '' ||
        categoryFilter !== 'all' ||
        severityFilter !== 'all' ||
        statusFilter !== 'all'

    const resetFilters = () => {
        setSearch('')
        setCategoryFilter('all')
        setSeverityFilter('all')
        setStatusFilter('all')
    }

    const visibleAccidents = useMemo(() => {
        const q = search.trim().toLowerCase()

        return accidents.filter((acc) => {
            if (categoryFilter !== 'all' && acc.category !== categoryFilter) return false
            if (severityFilter !== 'all' && acc.severity !== severityFilter) return false
            if (statusFilter !== 'all' && acc.status !== statusFilter) return false

            if (!q) return true
            return (
                acc.title.toLowerCase().includes(q) ||
                acc.category.toLowerCase().includes(q) ||
                acc.description?.toLowerCase().includes(q)
            )
        })
    }, [accidents, search, categoryFilter, severityFilter, statusFilter])

    return {
        search,
        setSearch,
        categoryFilter,
        setCategoryFilter,
        severityFilter,
        setSeverityFilter,
        statusFilter,
        setStatusFilter,
        filterOptions,
        hasActiveFilters,
        resetFilters,
        visibleAccidents,
    }
}