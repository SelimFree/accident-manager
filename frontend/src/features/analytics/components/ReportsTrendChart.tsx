import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TOOLTIP_CONTENT_STYLE } from '@/features/analytics/chart-styles'
import type { TrendPoint } from '@/features/analytics/hooks/useAccidentStats'

interface ReportsTrendChartProps {
    data: TrendPoint[]
}

export default function ReportsTrendChart({ data }: ReportsTrendChartProps) {
    if (data.length <= 1) return null

    return (
        <Card className="shadow-none">
            <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Reports Over Time
                </CardTitle>
            </CardHeader>
            <CardContent className="h-44 pt-0">
                <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={data} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
                        <defs>
                            <linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#0f172a" stopOpacity={0.2} />
                                <stop offset="95%" stopColor="#0f172a" stopOpacity={0} />
                            </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                        <XAxis
                            dataKey="date"
                            tick={{ fontSize: 11, fill: '#64748b' }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            tick={{ fontSize: 11, fill: '#64748b' }}
                            tickLine={false}
                            axisLine={false}
                            allowDecimals={false}
                        />
                        <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
                        <Area
                            type="monotone"
                            dataKey="count"
                            name="Incidents"
                            stroke="#0f172a"
                            strokeWidth={2}
                            fill="url(#trendFill)"
                        />
                    </AreaChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}