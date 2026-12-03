import { useEffect, useMemo, useRef } from 'react'
import { useMap } from 'react-leaflet'
import L from 'leaflet'
import type { Accident, AccidentStatus, IncidentSeverity } from '@/types'

const SEVERITY_WEIGHT: Record<IncidentSeverity, number> = {
    low: 0.45,
    medium: 0.72,
    high: 1.0,
}

const STATUS_MULTIPLIER: Record<AccidentStatus, number> = {
    approved: 1.0,
    pending: 0.75,
    resolved: 0.25,
    rejected: 0,
}

const RADIUS = 26
const BLUR = 18
const BRUSH_RADIUS = RADIUS + BLUR

const GRADIENT_STOPS: [number, string][] = [
    [0.15, '#3b82f6'],
    [0.45, '#22c55e'],
    [0.72, '#f59e0b'],
    [1.0, '#ef4444'],
]

function createBrush(radius: number, blur: number): HTMLCanvasElement {
    const r = radius + blur
    const canvas = document.createElement('canvas')
    canvas.width = r * 2
    canvas.height = r * 2

    const ctx = canvas.getContext('2d')
    if (!ctx) return canvas

    const grad = ctx.createRadialGradient(r, r, radius * 0.15, r, r, r)
    grad.addColorStop(0, 'rgba(0, 0, 0, 1)')
    grad.addColorStop(radius / r, 'rgba(0, 0, 0, 0.55)')
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)')

    ctx.fillStyle = grad
    ctx.fillRect(0, 0, r * 2, r * 2)
    return canvas
}

function createColorLut(): Uint8ClampedArray {
    const canvas = document.createElement('canvas')
    canvas.width = 1
    canvas.height = 256

    const ctx = canvas.getContext('2d')
    if (!ctx) return new Uint8ClampedArray(1024)

    const grad = ctx.createLinearGradient(0, 0, 0, 256)
    for (const [stop, color] of GRADIENT_STOPS) {
        grad.addColorStop(stop, color)
    }

    ctx.fillStyle = grad
    ctx.fillRect(0, 0, 1, 256)
    return ctx.getImageData(0, 0, 1, 256).data
}

interface HeatmapLayerProps {
    accidents: Accident[]
}

export default function HeatmapLayer({ accidents }: HeatmapLayerProps) {
    const map = useMap()

    const points = useMemo<[number, number, number][]>(() => {
        const result: [number, number, number][] = []

        for (const acc of accidents) {
            const lat = acc.coordinates?.[0]
            const lng = acc.coordinates?.[1]
            if (typeof lat !== 'number' || typeof lng !== 'number') continue

            const statusFactor = STATUS_MULTIPLIER[acc.status] ?? 1
            if (statusFactor === 0) continue

            const baseWeight = SEVERITY_WEIGHT[acc.severity] ?? 0.6
            result.push([lat, lng, baseWeight * statusFactor])
        }

        return result
    }, [accidents])

    const pointsRef = useRef(points)
    const scheduleDrawRef = useRef<(() => void) | null>(null)

    useEffect(() => {
        pointsRef.current = points
        scheduleDrawRef.current?.()
    }, [points])

    useEffect(() => {
        const pane = map.getPanes().overlayPane
        if (!pane) return

        const canvas = document.createElement('canvas')
        canvas.className = 'leaflet-heatmap-layer leaflet-layer leaflet-zoom-hide'
        canvas.style.pointerEvents = 'none'
        pane.appendChild(canvas)

        const brush = createBrush(RADIUS, BLUR)
        const colorLut = createColorLut()

        let rafId: number | null = null

        const draw = () => {
            rafId = null
            const size = map.getSize()
            if (size.x === 0 || size.y === 0) return

            if (canvas.width !== size.x || canvas.height !== size.y) {
                canvas.width = size.x
                canvas.height = size.y
            }

            const topLeft = map.containerPointToLayerPoint([0, 0])
            L.DomUtil.setPosition(canvas, topLeft)

            const ctx = canvas.getContext('2d', { willReadFrequently: true })
            if (!ctx) return

            ctx.clearRect(0, 0, size.x, size.y)

            const currentPoints = pointsRef.current
            if (currentPoints.length === 0) return

            for (const [lat, lng, weight] of currentPoints) {
                const pt = map.latLngToContainerPoint([lat, lng])
                if (
                    pt.x < -BRUSH_RADIUS ||
                    pt.x > size.x + BRUSH_RADIUS ||
                    pt.y < -BRUSH_RADIUS ||
                    pt.y > size.y + BRUSH_RADIUS
                ) {
                    continue
                }

                ctx.globalAlpha = Math.min(Math.max(weight, 0.1), 1)
                ctx.drawImage(brush, pt.x - BRUSH_RADIUS, pt.y - BRUSH_RADIUS)
            }

            ctx.globalAlpha = 1

            const imageData = ctx.getImageData(0, 0, size.x, size.y)
            const pixels = imageData.data

            for (let i = 3; i < pixels.length; i += 4) {
                const alpha = pixels[i]
                if (alpha === 0) continue

                const lutIndex = alpha * 4
                pixels[i - 3] = colorLut[lutIndex]
                pixels[i - 2] = colorLut[lutIndex + 1]
                pixels[i - 1] = colorLut[lutIndex + 2]
                pixels[i] = Math.min(220, Math.round(alpha * 1.15))
            }

            ctx.putImageData(imageData, 0, 0)
        }

        const scheduleDraw = () => {
            if (rafId !== null) return
            rafId = requestAnimationFrame(draw)
        }

        scheduleDrawRef.current = scheduleDraw
        scheduleDraw()

        const hideCanvas = () => {
            canvas.style.visibility = 'hidden'
        }

        const showAndDraw = () => {
            canvas.style.visibility = 'visible'
            scheduleDraw()
        }

        scheduleDrawRef.current = showAndDraw
        showAndDraw()

        map.on('zoomstart', hideCanvas)
        map.on('moveend zoomend viewreset resize', showAndDraw)

        return () => {
            scheduleDrawRef.current = null
            map.off('zoomstart', hideCanvas)
            map.off('moveend zoomend viewreset resize', showAndDraw)
            if (rafId !== null) cancelAnimationFrame(rafId)
            canvas.remove()
        }
    }, [map])

    return null
}