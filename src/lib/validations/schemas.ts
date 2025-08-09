import { z } from 'zod'

// Profile validation schemas
export const profileUpdateSchema = z.object({
  display_name: z.string().min(1, 'Display name is required').max(100, 'Display name is too long'),
  bio: z.string().max(500, 'Bio is too long').optional(),
  avatar_url: z.string().url('Invalid avatar URL').optional().or(z.literal('')),
})

export const usernameSchema = z
  .string()
  .min(3, 'Username must be at least 3 characters')
  .max(30, 'Username must be less than 30 characters')
  .regex(/^[a-zA-Z0-9._]+$/, 'Username can only contain letters, numbers, dots, and underscores')

// Post validation schemas
export const postCreateSchema = z.object({
  place_id: z.string().uuid('Invalid place ID'),
  content: z.string().max(500, 'Content is too long').optional(),
  visibility: z.enum(['followers', 'mutual', 'list']).default('followers'),
})

// File validation schemas
export const imageFileSchema = z
  .instanceof(File)
  .refine((file) => file.size <= 5 * 1024 * 1024, 'Image must be less than 5MB')
  .refine(
    (file) => ['image/jpeg', 'image/png', 'image/webp'].includes(file.type),
    'Image must be JPEG, PNG, or WebP'
  )

export const videoFileSchema = z
  .instanceof(File)
  .refine((file) => file.size <= 30 * 1024 * 1024, 'Video must be less than 30MB')
  .refine((file) => file.type === 'video/mp4', 'Video must be MP4 format')

// Place validation schemas
export const placeCreateSchema = z.object({
  google_place_id: z.string().min(1, 'Place ID is required'),
  name: z.string().min(1, 'Place name is required'),
  formatted_address: z.string().optional(),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  place_types: z.array(z.string()).optional(),
})

// Authentication schemas
export const signUpSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  username: usernameSchema,
  display_name: z.string().min(1, 'Display name is required').max(100),
})

export const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

// Interest validation schemas
export const interestSchema = z
  .string()
  .min(1, 'Interest cannot be empty')
  .max(50, 'Interest is too long')
  .regex(/^[a-zA-Z0-9\s\-_]+$/, 'Interest contains invalid characters')

export const interestsSchema = z.array(interestSchema).max(20, 'Too many interests')

// Search validation schemas
export const locationSearchSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  radius: z.number().min(100).max(50000).default(3000), // 100m to 50km, default 3km
})

export const placeSearchSchema = z.object({
  query: z.string().min(1, 'Search query is required').max(100),
  lat: z.number().min(-90).max(90).optional(),
  lng: z.number().min(-180).max(180).optional(),
  sessiontoken: z.string().optional(),
})

// Video duration validation (client-side only)
export function validateVideoDuration(file: File): Promise<boolean> {
  return new Promise((resolve) => {
    const video = document.createElement('video')
    video.preload = 'metadata'
    
    video.onloadedmetadata = () => {
      const duration = video.duration
      URL.revokeObjectURL(video.src)
      resolve(duration >= 5 && duration <= 15) // 5-15 seconds
    }
    
    video.onerror = () => {
      URL.revokeObjectURL(video.src)
      resolve(false)
    }
    
    video.src = URL.createObjectURL(file)
  })
}

// Type exports for use in components
export type ProfileUpdateData = z.infer<typeof profileUpdateSchema>
export type PostCreateData = z.infer<typeof postCreateSchema>
export type PlaceCreateData = z.infer<typeof placeCreateSchema>
export type SignUpData = z.infer<typeof signUpSchema>
export type SignInData = z.infer<typeof signInSchema>
export type LocationSearchData = z.infer<typeof locationSearchSchema>
export type PlaceSearchData = z.infer<typeof placeSearchSchema>