import type { PublicMapFilters } from '@/features/map/map-filters'
import type { IncidentCategory, IncidentSeverity } from '@/types'
import { create } from 'zustand'

export type MapViewMode = 'markers' | 'heatmap' | 'both'

interface MapState {
    viewMode: MapViewMode
    filters: PublicMapFilters
    categories: IncidentCategory[]
    severities: IncidentSeverity[]
    focusedAccident: { id: string; coordinates: [number, number] } | null
    openPopupId: string | null

    setViewMode: (mode: MapViewMode) => void
    setBoundingBox: (bounds: { west: number; south: number; east: number; north: number }) => void
    setLimit: (limit: number) => void
    toggleCategory: (category: IncidentCategory) => void
    toggleSeverity: (severity: IncidentSeverity) => void
    resetFilters: () => void
    focusAccident: (id: string, coordinates: [number, number]) => void
    clearFocusedAccident: () => void
    setOpenPopupId: (id: string | null) => void
}

const ALL_CATEGORIES: IncidentCategory[] = ['accident', 'road_work', 'road_closure', 'pothole', 'traffic_light', 'other']
const ALL_SEVERITIES: IncidentSeverity[] = ['low', 'medium', 'high']

export const useMapStore = create<MapState>((set) => ({
    viewMode: 'markers',
    filters: {
        limit: 100,
        west: null,
        south: null,
        east: null,
        north: null,
    },
    categories: ALL_CATEGORIES,
    severities: ALL_SEVERITIES,
    focusedAccident: null,
    openPopupId: null,

    setViewMode: (viewMode) => set({ viewMode }),
    setBoundingBox: (bounds) => set((state) => ({
        filters: { ...state.filters, ...bounds }
    })),

    setLimit: (limit) => set((state) => ({
        filters: { ...state.filters, limit }
    })),

    toggleCategory: (category) => set((state) => ({
        categories: state.categories.includes(category)
            ? state.categories.filter((c) => c !== category)
            : [...state.categories, category]
    })),

    toggleSeverity: (severity) => set((state) => ({
        severities: state.severities.includes(severity)
            ? state.severities.filter((s) => s !== severity)
            : [...state.severities, severity]
    })),

    resetFilters: () => set({
        categories: ALL_CATEGORIES,
        severities: ALL_SEVERITIES,
    }),

    focusAccident: (id, coordinates) =>
        set({ focusedAccident: { id, coordinates }, openPopupId: null }),
    clearFocusedAccident: () => set({ focusedAccident: null }),
    setOpenPopupId: (id) => set({ openPopupId: id }),
}))