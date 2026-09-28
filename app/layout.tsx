import type { Metadata } from 'next'
import { Inter, Luckiest_Guy } from 'next/font/google'
import Script from 'next/script'
import { Analytics } from '@vercel/analytics/next'
import { ThemeProvider } from '@/components/theme-provider'
import { AnalyticsLoader } from '@/components/analytics-loader'
import { CookieConsent } from '@/components/cookie-consent'
import { SITE_URL, SITE_NAME, SITE_DESCRIPTION, GA_ID, TWITTER_HANDLE, SOCIAL_URLS, CONTACT_EMAIL } from '@/lib/constants'
import './globals.css'

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/web-app-manifest-512x512.png`,
        width: 512,
        height: 512,
      },
      sameAs: [
        SOCIAL_URLS.twitter,
        SOCIAL_URLS.instagram,
        SOCIAL_URLS.facebook,
        SOCIAL_URLS.youtube,
        SOCIAL_URLS.reddit,
      ],
      contactPoint: {
        "@type": "ContactPoint",
        email: CONTACT_EMAIL,
        contactType: "customer support",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: SITE_URL,
      name: SITE_NAME,
      description: SITE_DESCRIPTION,
      publisher: { "@id": `${SITE_URL}/#organization` },
      inLanguage: "en",
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${SITE_URL}/news?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ],
}

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const luckiestGuy = Luckiest_Guy({ weight: '400', subsets: ['latin'], variable: '--font-luckiest' })

export const metadata: Metadata = {
  title: 'Cricket Stats, Leagues & Match Analysis | CricCity',
  description: SITE_DESCRIPTION,
  metadataBase: new URL(SITE_URL),
  icons: {
    icon: '/favicon.ico',
    apple: '/apple-icon.png',
  },
  openGraph: {
    title: 'Cricket Stats, Leagues & Match Analysis | CricCity',
    description: SITE_DESCRIPTION,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: 'website',
    locale: 'en_IN',
    images: [{ url: `${SITE_URL}/opengraph-image.png`, width: 1200, height: 630, alt: 'CricCity — Cricket Stats, Insights & Fan Culture' }],
  },
  twitter: {
    card: 'summary_large_image',
    site: TWITTER_HANDLE,
    images: [`${SITE_URL}/opengraph-image.png`],
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${luckiestGuy.variable}`} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="preconnect" href="https://www.googletagmanager.com" />
      </head>
      <body className="font-sans antialiased overflow-x-hidden">
        <Script id="site-jsonld" type="application/ld+json" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[9999] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-brand-text focus:shadow-lg">
          Skip to main content
        </a>
        <ThemeProvider attribute="class" defaultTheme="light" forcedTheme="light" disableTransitionOnChange>
          {children}
        </ThemeProvider>
        {process.env.NODE_ENV === 'production' && (
          <Script
            src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1170497600467040"
            strategy="afterInteractive"
            crossOrigin="anonymous"
          />
        )}
        {process.env.NODE_ENV === 'production' && <Analytics />}
        {process.env.NODE_ENV === 'production' && GA_ID && <AnalyticsLoader gaId={GA_ID} />}
        <CookieConsent />
      </body>
    </html>
  )
}
