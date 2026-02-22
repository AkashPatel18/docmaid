# Analytics & SEO Setup Guide

Step-by-step guide to complete the Analytics and SEO configuration for Docmaid.

---

## What's Already Done

- [x] `robots.txt` - Search engine crawling rules
- [x] `sitemap.ts` - Dynamic sitemap generation
- [x] SEO metadata in `layout.tsx` - Title, description, Open Graph, Twitter cards
- [x] Google Analytics integration - Ready, needs GA ID
- [x] Analytics utility - Custom event tracking functions
- [x] OG image placeholder - SVG version created

---

## Step 1: Create Google Analytics 4 Property

### 1.1 Create Property

1. Go to [analytics.google.com](https://analytics.google.com)
2. Click **Admin** (gear icon)
3. Click **+ Create Property**
4. Enter:
   - Property name: `Docmaid`
   - Timezone: Your timezone
   - Currency: Your currency
5. Click **Next** → Select business details → Click **Create**

### 1.2 Create Data Stream

1. Select **Web** as platform
2. Enter:
   - Website URL: `https://docmaid-341315844836.asia-south1.run.app`
   - Stream name: `Docmaid Web`
3. Click **Create stream**

### 1.3 Get Measurement ID

After creating the stream, you'll see:
```
Measurement ID: G-XXXXXXXXXX
```

Copy this ID.

### 1.4 Add to Cloud Run

Add the GA ID as an environment variable in Cloud Run:

**Via Console:**
1. Go to Cloud Run → `docmaid` → **Edit & Deploy New Revision**
2. Go to **Variables & Secrets** tab
3. Add Environment Variable:
   ```
   Name:  NEXT_PUBLIC_GA_ID
   Value: G-XXXXXXXXXX
   ```
4. Click **Deploy**

**Via CLI:**
```bash
gcloud run services update docmaid \
  --region asia-south1 \
  --set-env-vars="NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX"
```

---

## Step 2: Set Up Google Search Console

### 2.1 Add Property

1. Go to [search.google.com/search-console](https://search.google.com/search-console)
2. Click **Add Property**
3. Select **URL prefix**
4. Enter: `https://docmaid-341315844836.asia-south1.run.app`

### 2.2 Verify Ownership

Choose one method:

**Option A: HTML Tag (Recommended)**
1. Copy the meta tag provided
2. Update `src/app/layout.tsx`:
   ```tsx
   verification: {
     google: 'your-verification-code',
   },
   ```
3. Deploy and click **Verify**

**Option B: Google Analytics**
If GA is already set up, Search Console can verify via GA.

### 2.3 Submit Sitemap

1. In Search Console, go to **Sitemaps**
2. Enter: `sitemap.xml`
3. Click **Submit**

Your sitemap URL: `https://docmaid-341315844836.asia-south1.run.app/sitemap.xml`

---

## Step 3: Create OG Image

The Open Graph image appears when sharing your link on social media.

### Requirements
- Size: 1200 x 630 pixels
- Format: PNG or JPG
- File: `public/og-image.png`

### Quick Options

**Option A: Use Canva (Free)**
1. Go to [canva.com](https://canva.com)
2. Create design → Custom size → 1200 x 630
3. Design your image with:
   - "Docmaid" title
   - "Markdown → Google Docs" tagline
   - Brand colors (purple #6c13e7)
4. Download as PNG
5. Save as `public/og-image.png`

**Option B: Use Figma**
1. Create 1200x630 frame
2. Design and export as PNG

**Option C: Convert SVG**
A placeholder SVG is at `public/og-image.svg`. Convert it to PNG:
```bash
# Using ImageMagick
convert public/og-image.svg public/og-image.png

# Or use online converter: svgtopng.com
```

---

## Step 4: Track Custom Events (Optional)

Use the analytics utility to track user actions.

### Available Functions

```tsx
import {
  trackSignIn,
  trackDocumentCreated,
  trackExportToGoogleDocs,
  trackMermaidRendered,
  trackPreviewToggle
} from '@/lib/analytics'

// Track sign in
trackSignIn()

// Track document creation
trackDocumentCreated()

// Track export
trackExportToGoogleDocs()

// Track Mermaid diagram render
trackMermaidRendered('flowchart')

// Track preview toggle
trackPreviewToggle('preview')
```

### Example Integration

In `src/app/dashboard/page.tsx`:
```tsx
import { trackExportToGoogleDocs } from '@/lib/analytics'

const handleExport = async () => {
  // ... export logic
  trackExportToGoogleDocs()
}
```

---

## Step 5: Verify Setup

### Check robots.txt
Visit: `https://your-domain/robots.txt`

Expected output:
```
User-agent: *
Allow: /
Sitemap: https://your-domain/sitemap.xml
```

### Check Sitemap
Visit: `https://your-domain/sitemap.xml`

Expected: XML with your page URLs

### Check GA
1. Open your site in browser
2. Go to GA → **Reports** → **Realtime**
3. You should see your visit

### Check Meta Tags
Use [metatags.io](https://metatags.io) to preview how your site appears on social media.

---

## Environment Variables Summary

### Local (.env)
```env
NEXT_PUBLIC_GA_ID="G-XXXXXXXXXX"
```

### Cloud Run
| Type | Name | Value |
|------|------|-------|
| Env Var | `NEXT_PUBLIC_GA_ID` | `G-XXXXXXXXXX` |

---

## Troubleshooting

### GA not tracking

1. Check `NEXT_PUBLIC_GA_ID` is set in Cloud Run
2. Verify GA property is active
3. Check browser console for errors
4. Disable ad blockers for testing

### Sitemap not found

1. Verify build includes sitemap
2. Check `src/app/sitemap.ts` exists
3. Rebuild and redeploy

### OG image not showing

1. Verify `public/og-image.png` exists
2. Check file is not too large (< 1MB)
3. Use [Facebook Debugger](https://developers.facebook.com/tools/debug/) to clear cache

### Search Console verification failed

1. Check verification meta tag is deployed
2. Wait a few minutes after deploy
3. Try alternate verification method

---

## Next Steps

After completing setup:

1. **Monitor GA** - Check traffic sources, user behavior
2. **Review Search Console** - Monitor indexing, fix issues
3. **Create content** - Blog posts for SEO
4. **Share on social** - Test OG image appearance
