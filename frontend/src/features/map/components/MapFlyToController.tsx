import { useEffect } from 'react'
import L from 'leaflet'
import { useMap } from 'react-leaflet'
import { useMapStore } from '@/stores/mapStore'

export default function MapFlyToController() {
    const map = useMap()
    const focusedAccident = useMapStore((state) => state.focusedAccident)
    const clearFocusedAccident = useMapStore((state) => state.clearFocusedAccident)
    const setOpenPopupId = useMapStore((state) => state.setOpenPopupId)

    useEffect(() => {
        if (!focusedAccident) return

        const { id, coordinates } = focusedAccident
        const [lat, lng] = coordinates

        if (typeof lat !== 'number' || typeof lng !== 'number' || Number.isNaN(lat) || Number.isNaN(lng)) {
            clearFocusedAccident()
            return
        }

        const targetZoom = Math.max(map.getZoom(), 15)
        const isAlreadyThere =
            map.getCenter().distanceTo(L.latLng(lat, lng)) < 5 &&
            map.getZoom() >= targetZoom

        if (isAlreadyThere) {
            setOpenPopupId(id)
            clearFocusedAccident()
            return
        }

        const handleMoveEnd = () => {
            setOpenPopupId(id)
            clearFocusedAccident()
        }

        map.stop()
        map.once('moveend', handleMoveEnd)
        map.flyTo([lat, lng], targetZoom, { duration: 0.8 })

        return () => {
            map.off('moveend', handleMoveEnd)
        }
    }, [focusedAccident, map, clearFocusedAccident, setOpenPopupId])

    return null
}