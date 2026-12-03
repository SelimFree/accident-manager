import { Loader2 } from 'lucide-react'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import type { AccidentStatus } from '@/types'
import { ALLOWED_TRANSITIONS, formatLabel, STATUS_STYLES } from '@/features/accidents-table/table-styles'

interface AccidentStatusCellProps {
    status: AccidentStatus
    isAdmin: boolean
    isUpdating: boolean
    onStatusChange: (nextStatus: string | null) => void
}

export default function AccidentStatusCell({
    status,
    isAdmin,
    isUpdating,
    onStatusChange,
}: AccidentStatusCellProps) {
    const allowedNext = ALLOWED_TRANSITIONS[status] ?? []
    const canEditStatus = isAdmin && allowedNext.length > 0

    return (
        <td
            className="px-3 py-2.5"
            onClick={(e) => {
                if (canEditStatus) e.stopPropagation()
            }}
        >
            {canEditStatus ? (
                <div className="flex items-center gap-1.5">
                    <Select
                        value={status}
                        disabled={isUpdating}
                        onValueChange={onStatusChange}
                    >
                        <SelectTrigger
                            className={`h-7 w-28 rounded-full border px-2.5 text-xs font-medium capitalize ${
                                STATUS_STYLES[status] ?? STATUS_STYLES.pending
                            }`}
                        >
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="z-2000">
                            {[status, ...allowedNext].map((option) => (
                                <SelectItem key={option} value={option} className="text-xs capitalize">
                                    {formatLabel(option)}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    {isUpdating && <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-400" />}
                </div>
            ) : (
                <span
                    className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium capitalize ${
                        STATUS_STYLES[status] ?? STATUS_STYLES.pending
                    }`}
                >
                    {status}
                </span>
            )}
        </td>
    )
}