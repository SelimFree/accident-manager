import type { Accident, AccidentStatus, IncidentSeverity } from '@/types'

export const SEVERITY_STYLES: Record<IncidentSeverity, string> = {
    high: 'bg-red-50 text-red-700 border-red-200',
    medium: 'bg-amber-50 text-amber-700 border-amber-200',
    low: 'bg-slate-100 text-slate-700 border-slate-200',
}

export const STATUS_STYLES: Record<AccidentStatus, string> = {
    pending: 'bg-amber-50 text-amber-700 border-amber-200',
    resolved: 'bg-green-50 text-green-700 border-green-200',
    rejected: 'bg-red-50 text-red-700 border-red-200',
    approved: 'bg-blue-50 text-blue-700 border-blue-200',
}

export const ALLOWED_TRANSITIONS: Record<AccidentStatus, AccidentStatus[]> = {
    pending: ['approved', 'rejected'],
    approved: ['rejected', 'resolved'],
    rejected: [],
    resolved: [],
}

export const formatLabel = (value: string) =>
    value.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())

export function getCoords(acc: Accident): [number, number] | null {
    const lat = acc.coordinates?.[0]
    const lng = acc.coordinates?.[1]
    if (typeof lat !== 'number' || typeof lng !== 'number') return null
    return [lat, lng]
}