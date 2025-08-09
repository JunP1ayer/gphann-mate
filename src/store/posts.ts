import { create } from 'zustand'
import type { Database } from '@/lib/supabase/client'
import type { MapBounds } from '@/types'

type Post = Database['public']['Tables']['posts']['Row'] & {
  user?: Database['public']['Tables']['profiles']['Row']
  place?: Database['public']['Tables']['places']['Row']
}

interface PostsState {
  posts: Post[]
  loading: boolean
  bounds: MapBounds | null
  selectedPost: Post | null
  setPosts: (posts: Post[]) => void
  addPost: (post: Post) => void
  setLoading: (loading: boolean) => void
  setBounds: (bounds: MapBounds | null) => void
  setSelectedPost: (post: Post | null) => void
}

export const usePostsStore = create<PostsState>((set, get) => ({
  posts: [],
  loading: false,
  bounds: null,
  selectedPost: null,
  setPosts: (posts) => set({ posts }),
  addPost: (post) => {
    const currentPosts = get().posts
    set({ posts: [post, ...currentPosts] })
  },
  setLoading: (loading) => set({ loading }),
  setBounds: (bounds) => set({ bounds }),
  setSelectedPost: (post) => set({ selectedPost: post }),
}))