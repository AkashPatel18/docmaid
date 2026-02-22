# Lemon Squeezy Payment Integration Guide

Complete guide for integrating Lemon Squeezy payments into Docmaid.

---

## Why Lemon Squeezy?

| Feature | Benefit |
|---------|---------|
| Merchant of Record | They handle taxes, compliance, chargebacks |
| No company needed | Works with PAN card for Indian individuals |
| Global payments | Accept USD, EUR, GBP, INR, etc. |
| Simple integration | Hosted checkout, no complex setup |
| Built for indie devs | Used by many solo founders |

---

## Understanding the Fees

### Fee Structure: 5% + 50¢ per transaction

**What this means:**
- 5% of the sale price
- Plus a fixed 50 cents ($0.50 / ₹42)

### Example Calculations

#### Example 1: $9/month Plan
```
Sale price:           $9.00
5% of $9:            -$0.45
Fixed fee:           -$0.50
─────────────────────────────
You receive:          $8.05
```
**You keep:** $8.05 out of $9 (89%)

#### Example 2: $29/month Plan
```
Sale price:           $29.00
5% of $29:           -$1.45
Fixed fee:           -$0.50
─────────────────────────────
You receive:          $27.05
```
**You keep:** $27.05 out of $29 (93%)

### Fee Breakdown by Price (USD & INR)

| Plan Price | Fee | You Receive | % Kept |
|------------|-----|-------------|--------|
| $5 (₹415) | $0.75 (₹62) | $4.25 (₹353) | 85% |
| $9 (₹747) | $0.95 (₹79) | $8.05 (₹668) | 89% |
| $19 (₹1,577) | $1.45 (₹120) | $17.55 (₹1,457) | 92% |
| $29 (₹2,407) | $1.95 (₹162) | $27.05 (₹2,245) | 93% |
| $49 (₹4,067) | $2.95 (₹245) | $46.05 (₹3,822) | 94% |
| $99 (₹8,217) | $5.45 (₹452) | $93.55 (₹7,765) | 94.5% |

*Exchange rate: 1 USD = ₹83 (approximate)*

### Pricing Strategy Insight

The fixed 50¢ fee impacts low prices more:

| Price | Effective Fee % |
|-------|-----------------|
| $5 | 15% |
| $9 | 10.5% |
| $19 | 7.6% |
| $29 | 6.7% |
| $49 | 6% |

**Recommendation:** Price plans at $9+ to keep fees under 11%.

---

## Account Setup

### Step 1: Create Account

1. Go to [lemonsqueezy.com](https://lemonsqueezy.com)
2. Click **"Get Started"**
3. Sign up with email
4. Verify email

### Step 2: Complete Profile

1. Go to **Settings** → **General**
2. Fill in:
   - Store name: `Docmaid`
   - Store URL: `docmaid` (becomes docmaid.lemonsqueezy.com)
   - Country: India
   - Currency: USD (recommended for global audience)

### Step 3: Add Payout Method

1. Go to **Settings** → **Payouts**
2. Choose payout method:

| Method | Processing Time | Minimum |
|--------|-----------------|---------|
| PayPal | 1-2 days | $50 |
| Bank Transfer (Wise) | 2-5 days | $50 |

**For India:** PayPal is easiest. Wise requires setup but has better rates.

### Step 4: Tax Settings

1. Go to **Settings** → **Taxes**
2. Lemon Squeezy handles tax collection automatically
3. They add VAT/GST to customers where required
4. You don't need to do anything!

---

## Create Products

### Step 1: Create a Product

1. Go to **Products** → **+ New Product**
2. Fill in:
   - Name: `Docmaid Pro`
   - Description: `Unlimited exports, all diagram types, priority support`
   - Media: Upload product image

### Step 2: Add Pricing Variants

Create your pricing tiers:

#### Free Tier (No product needed)
Handle in your app - no payment required.

#### Pro Monthly
```
Name: Pro Monthly
Price: $9/month
Billing: Monthly subscription
```

#### Pro Yearly (with discount)
```
Name: Pro Yearly
Price: $90/year ($7.50/month - save 17%)
Billing: Yearly subscription
```

### Step 3: Get Checkout Links

After creating variants, you'll get checkout URLs:
```
https://docmaid.lemonsqueezy.com/checkout/buy/xxxxx
```

---

## Integration Options

### Option 1: Hosted Checkout (Simplest)

Just link to Lemon Squeezy checkout. No code needed.

```tsx
// src/app/pricing/page.tsx
const plans = [
  {
    name: 'Free',
    price: '$0',
    features: ['5 exports/month', 'Basic diagrams'],
    checkoutUrl: null,
  },
  {
    name: 'Pro Monthly',
    price: '$9/mo',
    features: ['Unlimited exports', 'All diagram types', 'Priority support'],
    checkoutUrl: 'https://docmaid.lemonsqueezy.com/checkout/buy/xxxxx',
  },
  {
    name: 'Pro Yearly',
    price: '$90/yr',
    features: ['Everything in Pro', 'Save 17%', '2 months free'],
    checkoutUrl: 'https://docmaid.lemonsqueezy.com/checkout/buy/yyyyy',
  },
]

export default function PricingPage() {
  return (
    <div className="grid md:grid-cols-3 gap-8 p-8 max-w-5xl mx-auto">
      {plans.map((plan) => (
        <div key={plan.name} className="border rounded-2xl p-6 bg-white shadow-sm">
          <h2 className="text-2xl font-bold">{plan.name}</h2>
          <p className="text-3xl font-bold mt-2">{plan.price}</p>
          <ul className="mt-4 space-y-2">
            {plan.features.map((f) => (
              <li key={f} className="flex items-center gap-2">
                <span className="text-green-500">✓</span> {f}
              </li>
            ))}
          </ul>
          {plan.checkoutUrl ? (
            <a
              href={plan.checkoutUrl}
              className="mt-6 block w-full bg-purple-600 text-white py-3 rounded-lg text-center font-medium hover:bg-purple-700"
            >
              Subscribe
            </a>
          ) : (
            <a
              href="/dashboard"
              className="mt-6 block w-full border border-gray-300 py-3 rounded-lg text-center font-medium hover:bg-gray-50"
            >
              Get Started
            </a>
          )}
        </div>
      ))}
    </div>
  )
}
```

### Option 2: Checkout with Pre-filled Email

Pass user email to pre-fill checkout:

```tsx
const getCheckoutUrl = (baseUrl: string, email: string) => {
  return `${baseUrl}?checkout[email]=${encodeURIComponent(email)}`
}

// Usage
const checkoutUrl = getCheckoutUrl(
  'https://docmaid.lemonsqueezy.com/checkout/buy/xxxxx',
  session.user.email
)
```

### Option 3: Webhooks (For Subscription Status)

Handle subscription events to update user status in your database.

#### 1. Create Webhook Endpoint

```ts
// src/app/api/webhooks/lemonsqueezy/route.ts
import { NextResponse } from 'next/server'
import crypto from 'crypto'
import { prisma } from '@/lib/prisma'

const WEBHOOK_SECRET = process.env.LEMONSQUEEZY_WEBHOOK_SECRET!

function verifySignature(payload: string, signature: string): boolean {
  const hmac = crypto.createHmac('sha256', WEBHOOK_SECRET)
  const digest = hmac.update(payload).digest('hex')
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(digest))
}

export async function POST(request: Request) {
  const payload = await request.text()
  const signature = request.headers.get('x-signature') || ''

  if (!verifySignature(payload, signature)) {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 })
  }

  const event = JSON.parse(payload)
  const eventName = event.meta.event_name

  switch (eventName) {
    case 'subscription_created':
    case 'subscription_updated': {
      const email = event.data.attributes.user_email
      const status = event.data.attributes.status // active, cancelled, expired
      const customerId = event.data.attributes.customer_id

      await prisma.user.update({
        where: { email },
        data: {
          subscriptionStatus: status,
          customerId: String(customerId),
        },
      })
      break
    }

    case 'subscription_cancelled':
    case 'subscription_expired': {
      const email = event.data.attributes.user_email

      await prisma.user.update({
        where: { email },
        data: {
          subscriptionStatus: 'cancelled',
        },
      })
      break
    }
  }

  return NextResponse.json({ received: true })
}
```

#### 2. Configure Webhook in Lemon Squeezy

1. Go to **Settings** → **Webhooks**
2. Click **+ Add Webhook**
3. Enter:
   - URL: `https://your-domain/api/webhooks/lemonsqueezy`
   - Secret: Generate a random string
   - Events: Select all subscription events

#### 3. Add Environment Variables

```env
LEMONSQUEEZY_WEBHOOK_SECRET="your-webhook-secret"
```

---

## Update Prisma Schema

Add subscription fields to User model:

```prisma
// prisma/schema.prisma
model User {
  id            String    @id @default(cuid())
  name          String?
  email         String?   @unique
  emailVerified DateTime?
  image         String?
  accounts      Account[]
  sessions      Session[]
  documents     Document[]

  // Subscription fields
  subscriptionStatus String?   @default("free") // free, active, cancelled, expired
  customerId         String?   // Lemon Squeezy customer ID
  exportsThisMonth   Int       @default(0)
  lastExportReset    DateTime  @default(now())

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
}
```

Run migration:
```bash
npx prisma db push
```

---

## Usage Limits

Enforce limits based on subscription status:

```ts
// src/lib/subscription.ts
import { prisma } from './prisma'

const LIMITS = {
  free: 5,
  active: Infinity,
  cancelled: 5,  // Downgrade to free limits
  expired: 5,
}

export async function checkExportLimit(userId: string): Promise<{
  allowed: boolean
  used: number
  limit: number
}> {
  const user = await prisma.user.findUnique({ where: { id: userId } })

  if (!user) {
    return { allowed: false, used: 0, limit: 0 }
  }

  // Reset monthly counter
  const now = new Date()
  const lastReset = new Date(user.lastExportReset)
  if (now.getMonth() !== lastReset.getMonth() || now.getFullYear() !== lastReset.getFullYear()) {
    await prisma.user.update({
      where: { id: userId },
      data: { exportsThisMonth: 0, lastExportReset: now },
    })
    user.exportsThisMonth = 0
  }

  const status = user.subscriptionStatus || 'free'
  const limit = LIMITS[status as keyof typeof LIMITS] || LIMITS.free

  return {
    allowed: user.exportsThisMonth < limit,
    used: user.exportsThisMonth,
    limit: limit === Infinity ? -1 : limit,
  }
}

export async function incrementExportCount(userId: string): Promise<void> {
  await prisma.user.update({
    where: { id: userId },
    data: { exportsThisMonth: { increment: 1 } },
  })
}
```

Use in API route:

```ts
// src/app/api/convert/route.ts
import { checkExportLimit, incrementExportCount } from '@/lib/subscription'

export async function POST(request: Request) {
  const session = await getServerSession(authOptions)

  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { allowed, used, limit } = await checkExportLimit(session.user.id)

  if (!allowed) {
    return NextResponse.json({
      error: 'Export limit reached',
      used,
      limit,
      upgradeUrl: 'https://docmaid.lemonsqueezy.com/checkout/buy/xxxxx',
    }, { status: 403 })
  }

  // ... perform export ...

  await incrementExportCount(session.user.id)

  return NextResponse.json({ success: true, docUrl })
}
```

---

## Customer Portal

Let users manage their subscription:

```tsx
// Link to customer portal
const portalUrl = `https://docmaid.lemonsqueezy.com/billing`

// In your dashboard
<a href={portalUrl} target="_blank">
  Manage Subscription
</a>
```

Lemon Squeezy provides a hosted portal where users can:
- View invoices
- Update payment method
- Cancel subscription
- Download receipts

---

## Testing

### Test Mode

1. Go to **Settings** → **Test Mode** (toggle ON)
2. Create test products
3. Use test card: `4242 4242 4242 4242`
4. Test webhooks with test events

### Test Cards

| Card Number | Result |
|-------------|--------|
| 4242 4242 4242 4242 | Success |
| 4000 0000 0000 0002 | Declined |
| 4000 0000 0000 3220 | 3D Secure |

---

## Go Live Checklist

- [ ] Complete Lemon Squeezy onboarding
- [ ] Add payout method (PayPal/Bank)
- [ ] Create production products
- [ ] Set up webhooks with production URL
- [ ] Add webhook secret to Cloud Run secrets
- [ ] Test full flow in test mode
- [ ] Switch to live mode
- [ ] Test with real $1 payment
- [ ] Refund test payment

---

## Environment Variables

### Local (.env)
```env
LEMONSQUEEZY_WEBHOOK_SECRET="your-webhook-secret"
```

### Cloud Run Secrets
| Name | Value |
|------|-------|
| `LEMONSQUEEZY_WEBHOOK_SECRET` | Your webhook signing secret |

---

## Troubleshooting

### Webhook not receiving events

1. Check webhook URL is correct
2. Verify webhook is enabled in Lemon Squeezy
3. Check Cloud Run logs for errors
4. Verify signature validation

### Subscription status not updating

1. Check webhook events are being received
2. Verify user email matches
3. Check Prisma schema has subscription fields
4. Run `npx prisma db push`

### Payment failing

1. Check test mode vs live mode
2. Verify product is published
3. Check checkout URL is correct

---

## Resources

- [Lemon Squeezy Docs](https://docs.lemonsqueezy.com)
- [Webhook Events Reference](https://docs.lemonsqueezy.com/api/webhooks)
- [API Reference](https://docs.lemonsqueezy.com/api)
- [Help Center](https://help.lemonsqueezy.com)
