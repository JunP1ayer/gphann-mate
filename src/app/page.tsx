'use client'

import { useAuthStore } from '@/store/auth'
import { MapView } from '@/components/map/map-view'
import { Navbar } from '@/components/layout/navbar'

export default function HomePage() {
  const { user, profile, loading } = useAuthStore()

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (!user || !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold">Welcome to FollowMap</h1>
          <p className="text-muted-foreground">
            Please sign in to discover places through your network
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <MapView />
      </main>
    </div>
  )
}
