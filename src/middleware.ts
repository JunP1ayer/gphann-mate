import { createMiddlewareClient } from '@supabase/auth-helpers-nextjs'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import type { Database } from '@/lib/supabase/client'

export async function middleware(req: NextRequest) {
  const res = NextResponse.next()
  const supabase = createMiddlewareClient<Database>({ req, res })

  const {
    data: { session },
  } = await supabase.auth.getSession()

  // Protected routes that require authentication
  const protectedPaths = ['/post', '/profile', '/settings']
  const isProtectedPath = protectedPaths.some((path) =>
    req.nextUrl.pathname.startsWith(path)
  )

  // Auth routes that should redirect if already authenticated
  const authPaths = ['/auth/signin', '/auth/signup', '/auth/onboarding']
  const isAuthPath = authPaths.some((path) =>
    req.nextUrl.pathname.startsWith(path)
  )

  // Redirect unauthenticated users away from protected routes
  if (isProtectedPath && !session) {
    const redirectUrl = new URL('/auth/signin', req.url)
    redirectUrl.searchParams.set('redirectTo', req.nextUrl.pathname)
    return NextResponse.redirect(redirectUrl)
  }

  // Redirect authenticated users away from auth pages
  if (isAuthPath && session) {
    return NextResponse.redirect(new URL('/', req.url))
  }

  // Check if authenticated user has completed profile setup
  if (session && req.nextUrl.pathname === '/') {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('username, display_name')
        .eq('id', session.user.id)
        .single()

      // If no profile exists or username/display_name is missing, redirect to onboarding
      if (error || !profile || !profile.username || !profile.display_name) {
        return NextResponse.redirect(new URL('/auth/onboarding', req.url))
      }
    } catch (error) {
      console.error('Error checking profile:', error)
      // If there's an error, redirect to onboarding to be safe
      return NextResponse.redirect(new URL('/auth/onboarding', req.url))
    }
  }

  return res
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public assets (images, etc.)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}