import type { AccidentStatus, IncidentSeverity } from '@/types'

export const STATUS_COLORS: Record<AccidentStatus, string> = {
    pending: '#f59e0b',
    approved: '#3b82f6',
    resolved: '#22c55e',
    rejected: '#ef4444',
}

export const SEVERITY_COLORS: Record<IncidentSeverity, string> = {
    high: '#ef4444',
    medium: '#f59e0b',
    low: '#94a3b8',
}

export const TOOLTIP_CONTENT_STYLE = {
    fontSize: 12,
    borderRadius: 8,
    borderColor: '#e2e8f0',
}

export const formatLabel = (value: string) =>
    value.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())