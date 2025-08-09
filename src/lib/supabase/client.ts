import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { createClient } from '@supabase/supabase-js'

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          username: string
          display_name: string
          avatar_url: string | null
          bio: string | null
          created_at: string
        }
        Insert: {
          id: string
          username: string
          display_name: string
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          username?: string
          display_name?: string
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
        }
      }
      places: {
        Row: {
          id: string
          google_place_id: string
          name: string
          formatted_address: string | null
          lat: number
          lng: number
          place_types: string[] | null
          cached_at: string
        }
        Insert: {
          id?: string
          google_place_id: string
          name: string
          formatted_address?: string | null
          lat: number
          lng: number
          place_types?: string[] | null
          cached_at?: string
        }
        Update: {
          id?: string
          google_place_id?: string
          name?: string
          formatted_address?: string | null
          lat?: number
          lng?: number
          place_types?: string[] | null
          cached_at?: string
        }
      }
      posts: {
        Row: {
          id: string
          user_id: string
          place_id: string
          content: string | null
          photo_url: string
          video_url: string
          visibility: 'followers' | 'mutual' | 'list'
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          place_id: string
          content?: string | null
          photo_url: string
          video_url: string
          visibility?: 'followers' | 'mutual' | 'list'
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          place_id?: string
          content?: string | null
          photo_url?: string
          video_url?: string
          visibility?: 'followers' | 'mutual' | 'list'
          created_at?: string
        }
      }
      follows: {
        Row: {
          follower_id: string
          followee_id: string
          created_at: string
        }
        Insert: {
          follower_id: string
          followee_id: string
          created_at?: string
        }
        Update: {
          follower_id?: string
          followee_id?: string
          created_at?: string
        }
      }
      interests: {
        Row: {
          user_id: string
          tag: string
        }
        Insert: {
          user_id: string
          tag: string
        }
        Update: {
          user_id?: string
          tag?: string
        }
      }
      want_to_go: {
        Row: {
          user_id: string
          post_id: string
        }
        Insert: {
          user_id: string
          post_id: string
        }
        Update: {
          user_id?: string
          post_id?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

export const createSupabaseClient = () =>
  createClientComponentClient<Database>()

// For server-side usage
export const createSupabaseServerClient = () =>
  createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  )