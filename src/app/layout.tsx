import type { Metadata } from 'next'
import { Inter, DM_Sans } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/Providers'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  weight: ['400', '500', '600', '700', '800'],
})

export const metadata: Metadata = {
  title: 'Docmaid - Transform Markdown to Beautiful Google Docs',
  description: 'Convert your PRDs and Markdown files to professionally formatted Google Docs with Mermaid diagram support. Free, fast, and secure.',
  keywords: ['markdown', 'google docs', 'mermaid', 'prd', 'documentation', 'converter'],
  openGraph: {
    title: 'Docmaid - Markdown to Google Docs',
    description: 'Transform your Markdown into beautiful Google Docs with Mermaid diagrams',
    type: 'website',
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
      </body>
    </html>
  )
}
