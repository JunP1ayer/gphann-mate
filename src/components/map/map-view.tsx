'use client'

import { useEffect } from 'react'
import { useMapStore } from '@/store/map'
import { useAuthStore } from '@/store/auth'

export function MapView() {
  const { user } = useAuthStore()
  const { isLoaded, center, zoom } = useMapStore()

  useEffect(() => {
    // Get user's location if permitted
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          useMapStore.getState().setUserLocation({ lat: latitude, lng: longitude })
          useMapStore.getState().setCenter({ lat: latitude, lng: longitude })
        },
        (error) => {
          console.log('Location access denied:', error)
          // Use default Tokyo location
        }
      )
    }
  }, [])

  if (!user) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Sign in to view your map</h2>
          <p className="text-muted-foreground">
            Discover places visited by people you follow
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="relative h-full w-full">
      {/* Placeholder for Google Maps - will be implemented next */}
      <div className="h-full w-full bg-muted flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-4xl">🗺️</div>
          <div>
            <h2 className="text-xl font-semibold mb-2">Welcome to FollowMap</h2>
            <p className="text-muted-foreground">
              Your interactive map will appear here
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Center: {center.lat.toFixed(4)}, {center.lng.toFixed(4)} | Zoom: {zoom}
            </p>
          </div>
        </div>
      </div>

      {/* Floating action button for creating posts */}
      <button
        className="absolute bottom-6 right-6 h-14 w-14 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-colors flex items-center justify-center text-2xl"
        onClick={() => {
          // TODO: Open post creation modal
          console.log('Create post clicked')
        }}
      >
        +
      </button>
    </div>
  )
}