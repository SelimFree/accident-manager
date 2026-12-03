import { useMemo, useState } from 'react'
import { Loader2, MapPin, RotateCcw, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { useFilteredAccidents } from '@/hooks/useFilteredAccidents'
import { useMapStore } from '@/stores/mapStore'
import { useAuthStore } from '@/stores/authStore'
import { useUpdateAccidentStatus } from '@/queries/accidents/useUpdateAccidentStatus'
import type { Accident, AccidentStatus, IncidentSeverity } from '@/types'

const SEVERITY_STYLES: Record<IncidentSeverity, string> = {
    high: 'bg-red-50 text-red-700 border-red-200',
    medium: 'bg-amber-50 text-amber-700 border-amber-200',
    low: 'bg-slate-100 text-slate-700 border-slate-200',
}

const STATUS_STYLES: Record<AccidentStatus, string> = {
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    resolved: 'bg-green-50 text-green-700 border-green-200',
    rejected: 'bg-red-50 text-red-700 border-red-200',
    approved: 'bg-blue-50 text-blue-700 border-blue-200',
}

const ALLOWED_TRANSITIONS: Record<AccidentStatus, AccidentStatus[]> = {
    pending: ['approved', 'rejected'],
    approved: ['rejected', 'resolved'],
    rejected: [],
    resolved: [],
}

const formatLabel = (value: string) =>
    value.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())

function getCoords(acc: Accident): [number, number] | null {
    const lat = acc.coordinates?.[0]
    const lng = acc.coordinates?.[1]
    if (typeof lat !== 'number' || typeof lng !== 'number') return null
    return [lat, lng]
}

export default function AccidentsTablePage() {
    const { accidents, isInitialLoad } = useFilteredAccidents()
    const focusCoordinates = useMapStore((state) => state.focusCoordinates)
    const isAdmin = useAuthStore((state) => state.user?.role === 'admin')

    const { mutate: updateStatus } = useUpdateAccidentStatus()
    const [updatingId, setUpdatingId] = useState<string | null>(null)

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

    const handleRowClick = (acc: Accident) => {
        const coords = getCoords(acc)
        if (coords) {
            focusCoordinates(coords)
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
            <div className="flex gap-2">
                <Select value={categoryFilter} onValueChange={(value) => setCategoryFilter(value ?? 'all')}>
                    <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent className="z-2000">
                        <SelectItem value="all">All Categories</SelectItem>
                        {filterOptions.categories.map((cat) => (
                            <SelectItem key={cat} value={cat}>
                                {formatLabel(cat)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select value={severityFilter} onValueChange={(value) => setSeverityFilter(value ?? 'all')}>
                    <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Severity" />
                    </SelectTrigger>
                    <SelectContent className="z-2000">
                        <SelectItem value="all">All Severities</SelectItem>
                        {filterOptions.severities.map((sev) => (
                            <SelectItem key={sev} value={sev}>
                                {formatLabel(sev)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select value={statusFilter} onValueChange={(value) => setStatusFilter(value ?? 'all')}>
                    <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent className="z-2000">
                        <SelectItem value="all">All Statuses</SelectItem>
                        {filterOptions.statuses.map((status) => (
                            <SelectItem key={status} value={status}>
                                {formatLabel(status)}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {hasActiveFilters && (
                    <div className="ml-auto flex justify-end">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={resetFilters}
                            className="h-7 px-2 text-xs text-slate-500 hover:text-slate-900"
                        >
                            <RotateCcw className="mr-1 h-3 w-3" />
                            Reset filters
                        </Button>
                    </div>
                )}
            </div>

            <div className="flex items-center justify-between gap-2">
                <div className="relative flex-1">
                    <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <Input
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search visible incidents..."
                        className="pl-9"
                    />
                </div>
                <span className="shrink-0 text-xs font-medium text-slate-500">
                    {visibleAccidents.length} / {accidents.length}
                </span>
            </div>

            {isInitialLoad ? (
                <div className="py-12 text-center text-sm text-slate-500">Loading incidents...</div>
            ) : visibleAccidents.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500">
                    No incidents match the current map area and filters.
                </div>
            ) : (
                <div className="overflow-hidden rounded-lg border border-slate-200">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500 uppercase">
                            <tr>
                                <th className="px-3 py-2.5">Incident</th>
                                <th className="px-3 py-2.5">Severity</th>
                                <th className="px-3 py-2.5">Status</th>
                                <th className="w-8 px-2 py-2.5"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {visibleAccidents.map((acc) => {
                                const isUpdating = updatingId === acc.id
                                const allowedNext = ALLOWED_TRANSITIONS[acc.status] ?? []
                                const canEditStatus = isAdmin && allowedNext.length > 0

                                return (
                                    <tr
                                        key={acc.id}
                                        onClick={() => handleRowClick(acc)}
                                        className="cursor-pointer transition-colors hover:bg-slate-50"
                                    >
                                        <td className="px-3 py-2.5">
                                            <div className="font-medium text-slate-900 line-clamp-1">{acc.title}</div>
                                            <div className="text-xs text-slate-500">{formatLabel(acc.category)}</div>
                                        </td>
                                        <td className="px-3 py-2.5">
                                            <span
                                                className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${SEVERITY_STYLES[acc.severity] ?? SEVERITY_STYLES.low
                                                    }`}
                                            >
                                                {acc.severity}
                                            </span>
                                        </td>
                                        <td
                                            className="px-3 py-2.5"
                                            onClick={(e) => {
                                                if (canEditStatus) e.stopPropagation()
                                            }}
                                        >
                                            {canEditStatus ? (
                                                <div className="flex items-center gap-1.5">
                                                    <Select
                                                        value={acc.status}
                                                        disabled={isUpdating}
                                                        onValueChange={(value) => handleStatusChange(acc, value)}
                                                    >
                                                        <SelectTrigger
                                                            className={`h-7 w-28 rounded-full border px-2.5 text-xs font-medium capitalize ${STATUS_STYLES[acc.status] ?? STATUS_STYLES.pending
                                                                }`}
                                                        >
                                                            <SelectValue />
                                                        </SelectTrigger>
                                                        <SelectContent className="z-2000">
                                                            {[acc.status, ...allowedNext].map((status) => (
                                                                <SelectItem key={status} value={status} className="text-xs capitalize">
                                                                    {formatLabel(status)}
                                                                </SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    {isUpdating && <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />}
                                                </div>
                                            ) : (
                                                <span
                                                    className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[acc.status] ?? STATUS_STYLES.pending
                                                        }`}
                                                >
                                                    {acc.status}
                                                </span>
                                            )}
                                        </td>
                                        <td className="px-2 py-2.5 text-slate-400">
                                            <MapPin className="h-4 w-4" />
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}