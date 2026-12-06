import { RotateCcw, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { formatLabel } from '@/features/accidents-table/table-styles'

interface AccidentsTableFiltersProps {
    search: string
    onSearchChange: (value: string) => void
    categoryFilter: string
    onCategoryChange: (value: string) => void
    severityFilter: string
    onSeverityChange: (value: string) => void
    statusFilter: string
    onStatusChange: (value: string) => void
    filterOptions: {
        categories: string[]
        severities: string[]
        statuses: string[]
    }
    hasActiveFilters: boolean
    onReset: () => void
    visibleCount: number
    totalCount: number
}

export default function AccidentsTableFilters({
    search,
    onSearchChange,
    categoryFilter,
    onCategoryChange,
    severityFilter,
    onSeverityChange,
    statusFilter,
    onStatusChange,
    filterOptions,
    hasActiveFilters,
    onReset,
    visibleCount,
    totalCount,
}: AccidentsTableFiltersProps) {
    return (
        <>
            <div className="flex gap-2">
                <Select value={categoryFilter} onValueChange={(value) => onCategoryChange(value ?? 'all')}>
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

                <Select value={severityFilter} onValueChange={(value) => onSeverityChange(value ?? 'all')}>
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

                <Select value={statusFilter} onValueChange={(value) => onStatusChange(value ?? 'all')}>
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
                            onClick={onReset}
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
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder="Search visible incidents..."
                        className="pl-9"
                    />
                </div>
                <span className="shrink-0 text-xs font-medium text-slate-500">
                    {visibleCount} / {totalCount}
                </span>
            </div>
        </>
    )
}