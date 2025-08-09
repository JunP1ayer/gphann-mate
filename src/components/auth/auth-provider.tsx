'use client'

import { createContext, useContext, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createSupabaseClient } from '@/lib/supabase/client'
import { useAuthStore } from '@/store/auth'
import type { User } from '@supabase/supabase-js'

const AuthContext = createContext<{
  supabase: ReturnType<typeof createSupabaseClient>
} | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const supabase = createSupabaseClient()
  const router = useRouter()
  const { setUser, setProfile, setLoading } = useAuthStore()
  const initialized = useRef(false)

  useEffect(() => {
    if (initialized.current) return
    initialized.current = true

    const getSession = async () => {
      setLoading(true)
      
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error) {
          console.error('Error getting session:', error)
          setUser(null)
          setProfile(null)
          return
        }

        if (session?.user) {
          setUser(session.user)
          await fetchProfile(session.user)
        } else {
          setUser(null)
          setProfile(null)
        }
      } catch (error) {
        console.error('Error in getSession:', error)
        setUser(null)
        setProfile(null)
      } finally {
        setLoading(false)
      }
    }

    const fetchProfile = async (user: User) => {
      try {
        const { data: profile, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single()

        if (error) {
          console.error('Error fetching profile:', error)
          setProfile(null)
          return
        }

        setProfile(profile)
      } catch (error) {
        console.error('Error in fetchProfile:', error)
        setProfile(null)
      }
    }

    // Set up auth state change listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        setUser(session.user)
        await fetchProfile(session.user)
        router.refresh()
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
        setProfile(null)
        router.push('/auth/signin')
      } else if (event === 'TOKEN_REFRESHED' && session?.user) {
        setUser(session.user)
      }
    })

    getSession()

    return () => {
      subscription.unsubscribe()
    }
  }, [supabase, router, setUser, setProfile, setLoading])

  return (
    <AuthContext.Provider value={{ supabase }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}