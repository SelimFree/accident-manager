import '@/features/map/leaflet-config'
import { MapContainer, TileLayer } from 'react-leaflet'
import { AlertCircle, Plus, X } from 'lucide-react'
import PageFullScreenLoader from '@/components/layout/PageFullScreenLoader'
import MapFilters from '@/features/map/components//MapFilter'
import MapBoundsUpdater from '@/features/map/components/MapBoundsUpdater'
import { useAuthStore } from '@/stores/authStore'
import { useState } from 'react'
import AccidentMarker from '@/features/map/components/AccidentMarker'
import LocationPicker from '@/features/map/components/LocationPicker'
import ReportIncidentModal from '@/features/map/components/ReportIncidentModal'
import { Button } from "@/components/ui/button"
import { useFilteredAccidents } from '@/hooks/useFilteredAccidents'
import MapFlyToController from '@/features/map/components/MapFlyToController'
import { useMapStore } from '@/stores/mapStore'
import HeatmapLayer from '@/features/map/components/HeatmapLayer'
import MapViewToggle from '@/features/map/components/MapViewToggle'
import { useHasRole } from '@/hooks/useHasRole'

const INITIAL_CENTER: [number, number] = [47.4979, 19.0402]
const INITIAL_ZOOM = 13

export default function AccidentMap() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated)
  const isAdmin = useHasRole('admin')
  const viewMode = useMapStore((state) => state.viewMode)
  const showMarkers = viewMode === 'markers' || viewMode === 'both'
  const showHeatmap = (viewMode === 'heatmap' || viewMode === 'both') && isAdmin

  const [isPickingLocation, setIsPickingLocation] = useState(false)
  const [reportCoordinates, setReportCoordinates] = useState<[number, number] | null>(null)

  const handleLocationPick = (coordinates: [number, number]) => {
    setIsPickingLocation(false)
    setReportCoordinates(coordinates)
  }

  const { accidents: filteredAccidents, isInitialLoad, isError: isPublicError } = useFilteredAccidents()

  if (isPublicError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-slate-50 text-slate-600 gap-2">
        <AlertCircle className="h-5 w-5 text-red-500" />
        <span>Failed to load incident data. Please refresh the page.</span>
      </div>
    )
  }

  return (
    <div className="h-full w-full relative">
      {isInitialLoad && <PageFullScreenLoader />}

      <MapFilters />
      {isAdmin && <MapViewToggle />}

      {isAuthenticated && (
        <Button
          onClick={() => setIsPickingLocation((picking) => !picking)}
          size="icon"
          variant={isPickingLocation ? 'outline' : 'default'}
          className="absolute bottom-6 right-6 z-1000 h-14 w-14 rounded-full shadow-xl hover:scale-105 transition-transform"
          title={isPickingLocation ? 'Cancel' : 'Report New Incident'}
        >
          {isPickingLocation ? <X className="h-6 w-6" /> : <Plus className="h-6 w-6" />}
        </Button>
      )}

      {isAuthenticated && isPickingLocation && (
        <div className="absolute top-4 left-1/2 z-1000 -translate-x-1/2 rounded-full bg-slate-900/90 px-4 py-2 text-sm text-white shadow-lg">
          Click on the map to place the incident
        </div>
      )}

      <ReportIncidentModal
        coordinates={reportCoordinates}
        onClose={() => setReportCoordinates(null)}
      />

      <MapContainer
        center={INITIAL_CENTER}
        zoom={INITIAL_ZOOM}
        scrollWheelZoom={true}
        className="h-full w-full isolate z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapBoundsUpdater />
        <MapFlyToController />
        <LocationPicker enabled={isAuthenticated && isPickingLocation} onPick={handleLocationPick} />
        {showHeatmap && <HeatmapLayer accidents={filteredAccidents} />}

        {showMarkers &&
          filteredAccidents.map((incident) => (
            <AccidentMarker key={incident.id} incident={incident} />
          ))}
      </MapContainer>
    </div>
  )
}