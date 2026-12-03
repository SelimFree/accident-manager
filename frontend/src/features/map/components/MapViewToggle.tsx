import { Flame, Layers, MapPin } from 'lucide-react'
import { useMapStore, type MapViewMode } from '@/stores/mapStore'

const OPTIONS: { value: MapViewMode; label: string; icon: typeof MapPin }[] = [
    { value: 'markers', label: 'Markers', icon: MapPin },
    { value: 'heatmap', label: 'Heatmap', icon: Flame },
    { value: 'both', label: 'Both', icon: Layers },
]

export default function MapViewToggle() {
    const viewMode = useMapStore((state) => state.viewMode)
    const setViewMode = useMapStore((state) => state.setViewMode)
    const showHeatmap = viewMode === 'heatmap' || viewMode === 'both'

    return (
        <div className="absolute bottom-6 left-4 z-1000 flex items-center gap-2">
            <div className="flex items-center rounded-lg border border-slate-200 bg-white/95 p-1 shadow-md backdrop-blur-xs">
                {OPTIONS.map(({ value, label, icon: Icon }) => {
                    const isActive = viewMode === value
                    return (
                        <button
                            key={value}
                            type="button"
                            onClick={() => setViewMode(value)}
                            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                                isActive
                                    ? 'bg-slate-900 text-white shadow-xs'
                                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                            }`}
                        >
                            <Icon className="h-3.5 w-3.5" />
                            <span>{label}</span>
                        </button>
                    )
                })}
            </div>

            {showHeatmap && (
                <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white/95 px-3 py-2 text-[11px] font-medium text-slate-600 shadow-md backdrop-blur-xs">
                    <span>Low</span>
                    <div
                        className="h-2.5 w-24 rounded-full"
                        style={{
                            background:
                                'linear-gradient(to right, #3b82f6 0%, #22c55e 38%, #f59e0b 70%, #ef4444 100%)',
                        }}
                    />
                    <span>High</span>
                </div>
            )}
        </div>
    )
}