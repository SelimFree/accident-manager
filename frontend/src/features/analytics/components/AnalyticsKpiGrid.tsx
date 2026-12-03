import { Activity, AlertTriangle, CheckCircle2, Clock } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

interface AnalyticsKpiGridProps {
    total: number
    pending: number
    highSeverityActive: number
    resolvedRate: number
}

export default function AnalyticsKpiGrid({
    total,
    pending,
    highSeverityActive,
    resolvedRate,
}: AnalyticsKpiGridProps) {
    return (
        <div className="grid grid-cols-2 gap-3">
            <Card className="shadow-none">
                <CardContent className="p-3.5">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>Incidents in View</span>
                        <Activity className="h-3.5 w-3.5 text-slate-400" />
                    </div>
                    <div className="mt-1 text-2xl font-bold text-slate-900">
                        {total.toLocaleString()}
                    </div>
                </CardContent>
            </Card>

            <Card className="shadow-none">
                <CardContent className="p-3.5">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>Pending Review</span>
                        <Clock className="h-3.5 w-3.5 text-amber-500" />
                    </div>
                    <div className="mt-1 text-2xl font-bold text-amber-600">
                        {pending.toLocaleString()}
                    </div>
                </CardContent>
            </Card>

            <Card className="shadow-none">
                <CardContent className="p-3.5">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>High Severity Open</span>
                        <AlertTriangle className="h-3.5 w-3.5 text-red-500" />
                    </div>
                    <div className="mt-1 text-2xl font-bold text-red-600">
                        {highSeverityActive.toLocaleString()}
                    </div>
                </CardContent>
            </Card>

            <Card className="shadow-none">
                <CardContent className="p-3.5">
                    <div className="flex items-center justify-between text-xs text-slate-500">
                        <span>Resolution Rate</span>
                        <CheckCircle2 className="h-3.5 w-3.5 text-green-600" />
                    </div>
                    <div className="mt-1 text-2xl font-bold text-green-700">
                        {resolvedRate}%
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}