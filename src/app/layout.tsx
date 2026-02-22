import type { Metadata } from 'next'
import { Inter, DM_Sans } from 'next/font/google'
import { GoogleAnalytics } from '@next/third-parties/google'
import './globals.css'
import { Providers } from '@/components/Providers'

const GA_ID = process.env.NEXT_PUBLIC_GA_ID

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  weight: ['400', '500', '600', '700', '800'],
})

const siteUrl = process.env.NEXTAUTH_URL || 'https://docmaid-341315844836.asia-south1.run.app'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Docmaid - Transform Markdown to Beautiful Google Docs',
    template: '%s | Docmaid',
  },
  description: 'Convert your PRDs and Markdown files to professionally formatted Google Docs with Mermaid diagram support. Free, fast, and secure.',
  keywords: ['markdown', 'google docs', 'mermaid', 'prd', 'documentation', 'converter', 'markdown to docs', 'diagram generator'],
  authors: [{ name: 'Docmaid' }],
  creator: 'Docmaid',
  openGraph: {
    title: 'Docmaid - Markdown to Google Docs',
    description: 'Transform your Markdown into beautiful Google Docs with Mermaid diagrams. Free, fast, and secure.',
    url: siteUrl,
    siteName: 'Docmaid',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Docmaid - Markdown to Google Docs Converter',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Docmaid - Markdown to Google Docs',
    description: 'Transform your Markdown into beautiful Google Docs with Mermaid diagrams',
    images: ['/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    // Add your Google Search Console verification code here
    // google: 'your-verification-code',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${inter.variable} ${dmSans.variable}`}>
      <body className="font-sans antialiased">
        <Providers>{children}</Providers>
        {GA_ID && <GoogleAnalytics gaId={GA_ID} />}
      </body>
    </html>
  )
}
