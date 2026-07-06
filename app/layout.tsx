import { Inter } from 'next/font/google'
import type { Metadata, Viewport } from 'next'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' })

export const metadata: Metadata = {
  title: 'Clarity — Business Problem Diagnosis',
  description: 'Describe what\'s going on in your business. Get a clear read on what kind of problem it is and how urgent it feels.',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f9f8f6',
  width: 'device-width',
  initialScale: 1,
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} bg-background`}>
      <body className="antialiased font-sans">
        {children}
      </body>
    </html>
  )
}
