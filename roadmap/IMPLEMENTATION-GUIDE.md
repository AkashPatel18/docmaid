# Implementation Guide

Technical implementation steps for priority roadmap items.

---

## 1. Google Analytics 4 Integration

### Step 1: Create GA4 Property

1. Go to [analytics.google.com](https://analytics.google.com)
2. Click **Admin** → **Create Property**
3. Enter property name: `Docmaid`
4. Configure data stream: **Web**
5. Enter your URL: `docmaid-xxxxx.asia-south1.run.app`
6. Copy the **Measurement ID** (G-XXXXXXXXXX)

### Step 2: Install Package

```bash
npm install @next/third-parties
```

### Step 3: Add to Layout

```tsx
// src/app/layout.tsx
import { GoogleAnalytics } from '@next/third-parties/google'

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        <GoogleAnalytics gaId="G-XXXXXXXXXX" />
      </body>
    </html>
  )
}
```

### Step 4: Track Custom Events

```tsx
// src/lib/analytics.ts
export function trackEvent(eventName: string, params?: Record<string, any>) {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', eventName, params)
  }
}

// Usage in components:
trackEvent('document_exported', { format: 'google_docs' })
trackEvent('mermaid_rendered', { diagram_type: 'flowchart' })
```

---

## 2. SEO Setup

### Step 1: Create robots.txt

```txt
// public/robots.txt
User-agent: *
Allow: /

Sitemap: https://your-domain.com/sitemap.xml
```

### Step 2: Create Sitemap

```tsx
// src/app/sitemap.ts
import { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://your-domain.com',
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: 'https://your-domain.com/dashboard',
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
  ]
}
```

### Step 3: Update Metadata

```tsx
// src/app/layout.tsx
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Docmaid - Convert Markdown to Google Docs',
  description: 'Transform your Markdown documents into beautifully formatted Google Docs with Mermaid diagram support.',
  keywords: ['markdown', 'google docs', 'converter', 'mermaid', 'diagrams'],
  authors: [{ name: 'Docmaid' }],
  openGraph: {
    title: 'Docmaid - Markdown to Google Docs',
    description: 'Convert Markdown to Google Docs with diagram support',
    url: 'https://your-domain.com',
    siteName: 'Docmaid',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'Docmaid Preview',
      },
    ],
    locale: 'en_US',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Docmaid - Markdown to Google Docs',
    description: 'Convert Markdown to Google Docs with diagram support',
    images: ['/og-image.png'],
  },
}
```

### Step 4: Google Search Console

1. Go to [search.google.com/search-console](https://search.google.com/search-console)
2. Click **Add Property**
3. Enter your URL
4. Verify via HTML tag or DNS
5. Submit your sitemap URL

---

## 3. Error Tracking with Sentry

### Step 1: Install Sentry

```bash
npx @sentry/wizard@latest -i nextjs
```

### Step 2: Configure

The wizard creates `sentry.client.config.ts`, `sentry.server.config.ts`, and `sentry.edge.config.ts`.

### Step 3: Add to Environment

```env
SENTRY_DSN=https://xxx@xxx.ingest.sentry.io/xxx
```

Add `SENTRY_DSN` to Cloud Run secrets.

---

## 4. Stripe Payment Integration

### Step 1: Install Stripe

```bash
npm install stripe @stripe/stripe-js
```

### Step 2: Create Stripe Client

```ts
// src/lib/stripe.ts
import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2023-10-16',
})
```

### Step 3: Create Checkout API

```ts
// src/app/api/checkout/route.ts
import { stripe } from '@/lib/stripe'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)

  if (!session?.user?.email) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { priceId } = await request.json()

  const checkoutSession = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer_email: session.user.email,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${process.env.NEXTAUTH_URL}/dashboard?success=true`,
    cancel_url: `${process.env.NEXTAUTH_URL}/pricing?canceled=true`,
  })

  return NextResponse.json({ url: checkoutSession.url })
}
```

### Step 4: Create Pricing Page

```tsx
// src/app/pricing/page.tsx
'use client'

const plans = [
  {
    name: 'Free',
    price: '$0',
    features: ['5 exports/month', 'Basic Mermaid diagrams'],
    priceId: null,
  },
  {
    name: 'Pro',
    price: '$9/mo',
    features: ['Unlimited exports', 'All diagram types', 'Priority support'],
    priceId: 'price_xxxxx',
  },
]

export default function PricingPage() {
  const handleCheckout = async (priceId: string) => {
    const res = await fetch('/api/checkout', {
      method: 'POST',
      body: JSON.stringify({ priceId }),
    })
    const { url } = await res.json()
    window.location.href = url
  }

  return (
    <div className="grid md:grid-cols-2 gap-8 p-8">
      {plans.map((plan) => (
        <div key={plan.name} className="border rounded-lg p-6">
          <h2 className="text-2xl font-bold">{plan.name}</h2>
          <p className="text-3xl font-bold mt-2">{plan.price}</p>
          <ul className="mt-4 space-y-2">
            {plan.features.map((f) => (
              <li key={f}>✓ {f}</li>
            ))}
          </ul>
          {plan.priceId && (
            <button
              onClick={() => handleCheckout(plan.priceId!)}
              className="mt-6 w-full bg-purple-600 text-white py-2 rounded"
            >
              Subscribe
            </button>
          )}
        </div>
      ))}
    </div>
  )
}
```

### Step 5: Add Webhook Handler

```ts
// src/app/api/webhooks/stripe/route.ts
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'
import { NextResponse } from 'next/server'

export async function POST(request: Request) {
  const body = await request.text()
  const signature = request.headers.get('stripe-signature')!

  let event
  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    )
  } catch (err) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  switch (event.type) {
    case 'checkout.session.completed':
      const session = event.data.object
      // Update user subscription in database
      await prisma.user.update({
        where: { email: session.customer_email! },
        data: {
          subscriptionId: session.subscription as string,
          subscriptionStatus: 'active',
        },
      })
      break

    case 'customer.subscription.deleted':
      // Handle subscription cancellation
      break
  }

  return NextResponse.json({ received: true })
}
```

---

## 5. Usage Tracking & Limits

### Step 1: Update Prisma Schema

```prisma
// prisma/schema.prisma
model User {
  // ... existing fields

  // Subscription
  subscriptionId     String?
  subscriptionStatus String?  @default("free")

  // Usage tracking
  exportsThisMonth   Int      @default(0)
  lastExportReset    DateTime @default(now())
}
```

### Step 2: Create Usage Check Middleware

```ts
// src/lib/usage.ts
import { prisma } from './prisma'

const LIMITS = {
  free: 5,
  pro: Infinity,
}

export async function checkUsageLimit(userId: string): Promise<boolean> {
  const user = await prisma.user.findUnique({ where: { id: userId } })

  if (!user) return false

  // Reset monthly counter if needed
  const now = new Date()
  const lastReset = new Date(user.lastExportReset)
  if (now.getMonth() !== lastReset.getMonth()) {
    await prisma.user.update({
      where: { id: userId },
      data: { exportsThisMonth: 0, lastExportReset: now },
    })
    return true
  }

  const tier = user.subscriptionStatus || 'free'
  const limit = LIMITS[tier as keyof typeof LIMITS] || LIMITS.free

  return user.exportsThisMonth < limit
}

export async function incrementUsage(userId: string): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { exportsThisMonth: { increment: 1 } },
  })
}
```

### Step 3: Use in API Route

```ts
// src/app/api/convert/route.ts
import { checkUsageLimit, incrementUsage } from '@/lib/usage'

export async function POST(request: Request) {
  // ... authentication check

  const canExport = await checkUsageLimit(session.user.id)
  if (!canExport) {
    return NextResponse.json(
      { error: 'Export limit reached. Upgrade to Pro for unlimited exports.' },
      { status: 403 }
    )
  }

  // ... perform conversion

  await incrementUsage(session.user.id)

  return NextResponse.json({ success: true, docUrl })
}
```

---

## 6. Custom Domain Setup

### Step 1: Purchase Domain

Recommended registrars:
- Cloudflare (cheapest renewals)
- Namecheap
- Google Domains

### Step 2: Add to Cloud Run

```bash
# Verify domain ownership
gcloud domains verify docmaid.io

# Create domain mapping
gcloud run domain-mappings create \
  --service docmaid \
  --domain docmaid.io \
  --region asia-south1
```

### Step 3: Configure DNS

Add these DNS records at your registrar:

| Type | Name | Value |
|------|------|-------|
| A | @ | (provided by GCP) |
| AAAA | @ | (provided by GCP) |
| CNAME | www | ghs.googlehosted.com |

### Step 4: Update Secrets

Update `NEXTAUTH_URL` secret:
```bash
echo -n "https://docmaid.io" | gcloud secrets versions add NEXTAUTH_URL --data-file=-
```

### Step 5: Update OAuth

1. Go to Google Cloud Console → APIs & Services → Credentials
2. Update authorized origins: `https://docmaid.io`
3. Update authorized redirect URIs: `https://docmaid.io/api/auth/callback/google`

---

## Environment Variables Summary

Add these to Cloud Run for full functionality:

```env
# Existing
NEXTAUTH_SECRET=xxx
NEXTAUTH_URL=https://docmaid.io
DATABASE_URL=xxx
GOOGLE_CLIENT_ID=xxx
GOOGLE_CLIENT_SECRET=xxx

# New - Analytics
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX

# New - Payments
STRIPE_SECRET_KEY=sk_live_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_xxx

# New - Error Tracking
SENTRY_DSN=https://xxx@sentry.io/xxx
```

---

## Next Steps

1. Start with Google Analytics (quickest win)
2. Add SEO basics (robots.txt, sitemap, meta tags)
3. Set up Sentry for error tracking
4. Plan pricing model before implementing Stripe
5. Purchase domain when ready to launch publicly
