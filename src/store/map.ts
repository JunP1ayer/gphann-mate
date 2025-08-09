import { create } from 'zustand'

interface MapState {
  map: google.maps.Map | null
  isLoaded: boolean
  center: { lat: number; lng: number }
  zoom: number
  userLocation: { lat: number; lng: number } | null
  setMap: (map: google.maps.Map | null) => void
  setIsLoaded: (loaded: boolean) => void
  setCenter: (center: { lat: number; lng: number }) => void
  setZoom: (zoom: number) => void
  setUserLocation: (location: { lat: number; lng: number } | null) => void
}

const DEFAULT_CENTER = { lat: 35.6762, lng: 139.6503 } // Tokyo
const DEFAULT_ZOOM = 13

export const useMapStore = create<MapState>((set) => ({
  map: null,
  isLoaded: false,
  center: DEFAULT_CENTER,
  zoom: DEFAULT_ZOOM,
  userLocation: null,
  setMap: (map) => set({ map }),
  setIsLoaded: (isLoaded) => set({ isLoaded }),
  setCenter: (center) => set({ center }),
  setZoom: (zoom) => set({ zoom }),
  setUserLocation: (userLocation) => set({ userLocation }),
}))