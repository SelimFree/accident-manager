import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useMap, useMapEvents } from 'react-leaflet'
import { useMapStore } from '@/stores/mapStore'

export default function MapBoundsUpdater() {
  const map = useMap()
  const setBoundingBox = useMapStore((state) => state.setBoundingBox)
  const lastBoundsRef = useRef<string | null>(null)
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const commitBounds = useCallback(() => {
    const bounds = map.getBounds()

    const newBounds = {
      south: bounds.getSouth(),
      west: bounds.getWest(),
      north: bounds.getNorth(),
      east: bounds.getEast(),
    }

    const boundsKey = [
      newBounds.south.toFixed(4),
      newBounds.west.toFixed(4),
      newBounds.north.toFixed(4),
      newBounds.east.toFixed(4),
    ].join(',')

    if (lastBoundsRef.current !== boundsKey) {
      lastBoundsRef.current = boundsKey
      setBoundingBox(newBounds)
    }
  }, [map, setBoundingBox])

  const scheduleUpdate = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    timeoutRef.current = setTimeout(commitBounds, 250)
  }, [commitBounds])

  const handlers = useMemo(() => ({ moveend: scheduleUpdate }), [scheduleUpdate])
  useMapEvents(handlers)

  useEffect(() => {
    commitBounds()
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current)
    }
  }, [commitBounds])

  return null
}