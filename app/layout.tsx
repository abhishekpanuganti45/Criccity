import type { Metadata } from 'next'
import { Geist, Geist_Mono, Luckiest_Guy } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { GoogleAnalytics } from '@next/third-parties/google'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });
const luckiestGuy = Luckiest_Guy({ weight: "400", subsets: ["latin"], variable: "--font-luckiest" });

export const metadata: Metadata = {
  title: 'CricCity — Cricket Stats, Insights & Fan Culture',
  description: 'Stats, insights, and cricket culture. CricCity is the fan-first platform for everything cricket.',
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={luckiestGuy.variable}>
      <body className="font-sans antialiased bg-white text-black overflow-x-hidden">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
        {process.env.NODE_ENV === 'production' && <GoogleAnalytics gaId="G-J0QWVXFE5T" />}
      </body>
    </html>
  )
}