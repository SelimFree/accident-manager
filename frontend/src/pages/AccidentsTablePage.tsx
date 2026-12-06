import { useState } from 'react'
import { useFilteredAccidents } from '@/hooks/useFilteredAccidents'
import { useMapStore } from '@/stores/mapStore'
import { useUpdateAccidentStatus } from '@/queries/accidents/useUpdateAccidentStatus'
import { useHasRole } from '@/hooks/useHasRole'
import type { Accident, AccidentStatus } from '@/types'
import { getCoords } from '@/features/accidents-table/table-styles'
import { useAccidentsTableFilters } from '@/features/accidents-table/hooks/useAccidentsTableFilters'
import AccidentsTableFilters from '@/features/accidents-table/components/AccidentsTableFilters'
import AccidentsTable from '@/features/accidents-table/components/AccidentsTable'

export default function AccidentsTablePage() {
    const { accidents, isInitialLoad } = useFilteredAccidents()
    const focusAccident = useMapStore((state) => state.focusAccident)
    const isAdmin = useHasRole('admin')

    const { mutate: updateStatus } = useUpdateAccidentStatus()
    const [updatingId, setUpdatingId] = useState<string | null>(null)

    const {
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
    } = useAccidentsTableFilters(accidents)

    const handleRowClick = (acc: Accident) => {
        const coords = getCoords(acc)
        if (coords) {
            focusAccident(acc.id, coords)
        }
    }

    const handleStatusChange = (acc: Accident, nextStatus: string | null) => {
        if (!nextStatus || nextStatus === acc.status) return
        setUpdatingId(acc.id)
        updateStatus(
            { id: acc.id, status: nextStatus as AccidentStatus },
            { onSettled: () => setUpdatingId(null) }
        )
    }

    return (
        <div className="flex flex-col gap-3">
            <AccidentsTableFilters
                search={search}
                onSearchChange={setSearch}
                categoryFilter={categoryFilter}
                onCategoryChange={setCategoryFilter}
                severityFilter={severityFilter}
                onSeverityChange={setSeverityFilter}
                statusFilter={statusFilter}
                onStatusChange={setStatusFilter}
                filterOptions={filterOptions}
                hasActiveFilters={hasActiveFilters}
                onReset={resetFilters}
                visibleCount={visibleAccidents.length}
                totalCount={accidents.length}
            />

            {isInitialLoad ? (
                <div className="py-12 text-center text-sm text-slate-500">Loading incidents...</div>
            ) : visibleAccidents.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500">
                    No incidents match the current map area and filters.
                </div>
            ) : (
                <AccidentsTable
                    accidents={visibleAccidents}
                    isAdmin={isAdmin}
                    updatingId={updatingId}
                    onRowClick={handleRowClick}
                    onStatusChange={handleStatusChange}
                />
            )}
        </div>
    )
}