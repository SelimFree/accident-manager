import { Loader2 } from 'lucide-react'
import { useFilteredAccidents } from '@/hooks/useFilteredAccidents'
import { useAccidentStats } from '@/features/analytics/hooks/useAccidentStats'
import { SEVERITY_COLORS, STATUS_COLORS } from '@/features/analytics/chart-styles'
import AnalyticsKpiGrid from '@/features/analytics/components/AnalyticsKpiGrid'
import ReportsTrendChart from '@/features/analytics/components/ReportsTrendChart'
import CategoryBarChart from '@/features/analytics/components/CategoryBarChart'
import BreakdownDonutCard from '@/features/analytics/components/BreakdownDonutCard'

export default function AnalyticsPage() {
    const { accidents, isInitialLoad, isError } = useFilteredAccidents()
    const stats = useAccidentStats(accidents)

    if (isInitialLoad) {
        return (
            <div className="flex h-64 items-center justify-center gap-2 text-sm text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading analytics...
            </div>
        )
    }

    if (isError) {
        return (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                Failed to load incident data.
            </div>
        )
    }

    if (stats.total === 0) {
        return (
            <div className="rounded-lg border border-dashed border-slate-200 py-12 text-center text-sm text-slate-500">
                No incidents in the current map view. Pan or zoom out to see analytics.
            </div>
        )
    }

    return (
        <div className="flex flex-col gap-4 pb-6">
            <div>
                <h2 className="text-sm font-semibold text-slate-900">Viewport Analytics</h2>
                <p className="text-xs text-slate-500">
                    Live metrics for {stats.total.toLocaleString()} loaded incidents in view
                </p>
            </div>

            <AnalyticsKpiGrid
                total={stats.total}
                pending={stats.pending}
                highSeverityActive={stats.highSeverityActive}
                resolvedRate={stats.resolvedRate}
            />

            <ReportsTrendChart data={stats.dailyTrend} />

            <CategoryBarChart data={stats.byCategory} />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <BreakdownDonutCard
                    title="By Status"
                    data={stats.byStatus}
                    colors={STATUS_COLORS}
                />
                <BreakdownDonutCard
                    title="By Severity"
                    data={stats.bySeverity}
                    colors={SEVERITY_COLORS}
                />
            </div>
        </div>
    )
}