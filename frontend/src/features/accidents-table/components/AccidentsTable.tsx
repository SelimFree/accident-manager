import { MapPin } from 'lucide-react'
import type { Accident } from '@/types'
import { formatLabel, SEVERITY_STYLES } from '@/features/accidents-table/table-styles'
import AccidentStatusCell from '@/features/accidents-table/components/AccidentStatusCell'

interface AccidentsTableProps {
    accidents: Accident[]
    isAdmin: boolean
    updatingId: string | null
    onRowClick: (accident: Accident) => void
    onStatusChange: (accident: Accident, nextStatus: string | null) => void
}

export default function AccidentsTable({
    accidents,
    isAdmin,
    updatingId,
    onRowClick,
    onStatusChange,
}: AccidentsTableProps) {
    return (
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
                    {accidents.map((acc) => (
                        <tr
                            key={acc.id}
                            onClick={() => onRowClick(acc)}
                            className="cursor-pointer transition-colors hover:bg-slate-50"
                        >
                            <td className="px-3 py-2.5">
                                <div className="font-medium text-slate-900 line-clamp-1">{acc.title}</div>
                                <div className="text-xs text-slate-500">{formatLabel(acc.category)}</div>
                            </td>
                            <td className="px-3 py-2.5">
                                <span
                                    className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${
                                        SEVERITY_STYLES[acc.severity] ?? SEVERITY_STYLES.low
                                    }`}
                                >
                                    {acc.severity}
                                </span>
                            </td>
                            <AccidentStatusCell
                                status={acc.status}
                                isAdmin={isAdmin}
                                isUpdating={updatingId === acc.id}
                                onStatusChange={(value) => onStatusChange(acc, value)}
                            />
                            <td className="px-2 py-2.5 text-slate-400">
                                <MapPin className="h-4 w-4" />
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}