import { useEffect } from 'react'
import { useMap } from 'react-leaflet'
import { useMapStore } from '@/stores/mapStore'

export default function MapFlyToController() {
  const map = useMap()
  const focusedCoordinates = useMapStore((state) => state.focusedCoordinates)
  const focusCoordinates = useMapStore((state) => state.focusCoordinates)

  useEffect(() => {
    if (!focusedCoordinates) return

    const [lat, lng] = focusedCoordinates
    if (typeof lat !== 'number' || typeof lng !== 'number' || Number.isNaN(lat) || Number.isNaN(lng)) {
      console.warn('MapFlyToController received invalid coordinates:', focusedCoordinates)
      focusCoordinates(null)
      return
    }

    const targetZoom = Math.max(map.getZoom(), 15)
    map.flyTo([lat, lng], targetZoom, { duration: 0.8 })
    focusCoordinates(null)
  }, [focusedCoordinates, map, focusCoordinates])

  return null
}