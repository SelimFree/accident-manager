import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatLabel, TOOLTIP_CONTENT_STYLE } from '@/features/analytics/chart-styles'
import type { BreakdownItem } from '@/features/analytics/hooks/useAccidentStats'

interface BreakdownDonutCardProps {
    title: string
    data: BreakdownItem[]
    colors: Record<string, string>
}

export default function BreakdownDonutCard({
    title,
    data,
    colors,
}: BreakdownDonutCardProps) {
    return (
        <Card className="shadow-none">
            <CardHeader className="pb-1">
                <CardTitle className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    {title}
                </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
                <div className="h-36">
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={data}
                                dataKey="count"
                                nameKey="label"
                                innerRadius={36}
                                outerRadius={56}
                                paddingAngle={2}
                            >
                                {data.map((entry) => (
                                    <Cell
                                        key={entry.label}
                                        fill={colors[entry.label] ?? '#64748b'}
                                    />
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={(value, name) => [value, formatLabel(String(name))]}
                                contentStyle={TOOLTIP_CONTENT_STYLE}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="mt-1 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs">
                    {data.map((item) => (
                        <div key={item.label} className="flex items-center gap-1.5 text-slate-600">
                            <span
                                className="h-2 w-2 rounded-full"
                                style={{ backgroundColor: colors[item.label] ?? '#64748b' }}
                            />
                            <span>{formatLabel(item.label)}</span>
                            <span className="font-medium text-slate-900">{item.count}</span>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}