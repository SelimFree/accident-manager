import { useMemo } from 'react'
import type { Accident, AccidentStatus, IncidentSeverity } from '@/types'
import { formatLabel } from '@/features/analytics/chart-styles'

export interface BreakdownItem<T extends string = string> {
    label: T
    count: number
}

export interface CategoryStat {
    label: string
    name: string
    count: number
}

export interface TrendPoint {
    date: string
    count: number
}

export interface AccidentStats {
    total: number
    pending: number
    highSeverityActive: number
    resolvedRate: number
    byStatus: BreakdownItem<AccidentStatus>[]
    bySeverity: BreakdownItem<IncidentSeverity>[]
    byCategory: CategoryStat[]
    dailyTrend: TrendPoint[]
}

function getTimestamp(acc: Accident): string | undefined {
    const record = acc as Accident & { created_at?: string; createdAt?: string }
    return record.created_at ?? record.createdAt
}

export function useAccidentStats(accidents: Accident[]): AccidentStats {
    return useMemo(() => {
        const total = accidents.length

        const statusCounts: Record<AccidentStatus, number> = {
            pending: 0,
            approved: 0,
            resolved: 0,
            rejected: 0,
        }
        const severityCounts: Record<IncidentSeverity, number> = {
            high: 0,
            medium: 0,
            low: 0,
        }
        const categoryMap = new Map<string, number>()
        const dayMap = new Map<string, number>()

        let highSeverityActive = 0

        for (const acc of accidents) {
            if (acc.status in statusCounts) {
                statusCounts[acc.status] += 1
            }
            if (acc.severity in severityCounts) {
                severityCounts[acc.severity] += 1
            }
            if (
                acc.severity === 'high' &&
                (acc.status === 'pending' || acc.status === 'approved')
            ) {
                highSeverityActive += 1
            }

            categoryMap.set(acc.category, (categoryMap.get(acc.category) ?? 0) + 1)

            const rawDate = getTimestamp(acc)
            if (rawDate) {
                const parsed = new Date(rawDate)
                if (!Number.isNaN(parsed.getTime())) {
                    const isoDay = parsed.toISOString().slice(0, 10)
                    dayMap.set(isoDay, (dayMap.get(isoDay) ?? 0) + 1)
                }
            }
        }

        const resolvedRate =
            total > 0 ? Math.round((statusCounts.resolved / total) * 1000) / 10 : 0

        const byStatus = (Object.entries(statusCounts) as [AccidentStatus, number][])
            .filter(([, count]) => count > 0)
            .map(([label, count]) => ({ label, count }))

        const bySeverity = (Object.entries(severityCounts) as [IncidentSeverity, number][])
            .filter(([, count]) => count > 0)
            .map(([label, count]) => ({ label, count }))

        const byCategory = Array.from(categoryMap.entries())
            .sort((a, b) => b[1] - a[1])
            .map(([label, count]) => ({
                label,
                name: formatLabel(label),
                count,
            }))

        const dailyTrend = Array.from(dayMap.entries())
            .sort(([a], [b]) => a.localeCompare(b))
            .slice(-30)
            .map(([isoDay, count]) => ({
                date: new Date(`${isoDay}T00:00:00`).toLocaleDateString('en-US', {
                    month: 'short',
                    day: 'numeric',
                }),
                count,
            }))

        return {
            total,
            pending: statusCounts.pending,
            highSeverityActive,
            resolvedRate,
            byStatus,
            bySeverity,
            byCategory,
            dailyTrend,
        }
    }, [accidents])
}