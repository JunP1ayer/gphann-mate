import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '@/components/auth/auth-provider'

const inter = Inter({
  variable: '--font-sans',
  subsets: ['latin'],
})

export const metadata: Metadata = {
  title: 'FollowMap - Discover places through your network',
  description: 'A location-based social app showing places visited by people you follow',
  keywords: ['social', 'location', 'map', 'restaurants', 'places', 'follow'],
  authors: [{ name: 'FollowMap Team' }],
  creator: 'FollowMap',
  metadataBase: new URL('http://localhost:3000'), // Update for production
  openGraph: {
    type: 'website',
    title: 'FollowMap',
    description: 'Discover places through your network',
    siteName: 'FollowMap',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'FollowMap',
    description: 'Discover places through your network',
  },
  viewport: {
    width: 'device-width',
    initialScale: 1,
    maximumScale: 1,
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <AuthProvider>
          <div className="relative flex min-h-screen flex-col">
            {children}
          </div>
        </AuthProvider>
      </body>
    </html>
  )
}
