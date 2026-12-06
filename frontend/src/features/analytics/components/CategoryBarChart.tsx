import {
    Bar,
    BarChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { TOOLTIP_CONTENT_STYLE } from '@/features/analytics/chart-styles'
import type { CategoryStat } from '@/features/analytics/hooks/useAccidentStats'

interface CategoryBarChartProps {
    data: CategoryStat[]
}

export default function CategoryBarChart({ data }: CategoryBarChartProps) {
    return (
        <Card className="shadow-none">
            <CardHeader className="pb-2">
                <CardTitle className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    By Category
                </CardTitle>
            </CardHeader>
            <CardContent className="h-52 pt-0">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={data}
                        layout="vertical"
                        margin={{ top: 0, right: 16, left: 4, bottom: 0 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" horizontal={false} />
                        <XAxis
                            type="number"
                            tick={{ fontSize: 11, fill: '#64748b' }}
                            tickLine={false}
                            axisLine={false}
                            allowDecimals={false}
                        />
                        <YAxis
                            type="category"
                            dataKey="name"
                            width={110}
                            tick={{ fontSize: 11, fill: '#334155' }}
                            tickLine={false}
                            axisLine={false}
                        />
                        <Tooltip contentStyle={TOOLTIP_CONTENT_STYLE} />
                        <Bar
                            dataKey="count"
                            name="Incidents"
                            fill="#334155"
                            radius={[0, 4, 4, 0]}
                            barSize={16}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    )
}