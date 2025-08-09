export interface User {
  id: string
  username: string
  display_name: string
  avatar_url?: string
  bio?: string
  created_at: string
}

export interface Place {
  id: string
  google_place_id: string
  name: string
  formatted_address?: string
  lat: number
  lng: number
  place_types?: string[]
  cached_at: string
}

export interface Post {
  id: string
  user_id: string
  place_id: string
  content?: string
  photo_url: string
  video_url: string
  visibility: 'followers' | 'mutual' | 'list'
  created_at: string
  user?: User
  place?: Place
}

export interface Follow {
  follower_id: string
  followee_id: string
  created_at: string
}

export interface Interest {
  user_id: string
  tag: string
}

export interface WantToGo {
  user_id: string
  post_id: string
}

export interface MapBounds {
  north: number
  south: number
  east: number
  west: number
}

export interface GooglePlaceResult {
  place_id: string
  name: string
  formatted_address: string
  geometry: {
    location: {
      lat: number
      lng: number
    }
  }
  types: string[]
}

export interface SessionToken {
  token: string
}