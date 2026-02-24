# Docmaid Infrastructure & DNS Architecture

## Overview

Docmaid uses a custom domain (`getdocmaid.com`) with Cloudflare as the DNS provider and CDN, proxying requests to Google Cloud Run.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              USER REQUEST                                    │
│                         https://getdocmaid.com                               │
└─────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                            CLOUDFLARE DNS                                    │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │  CNAME: getdocmaid.com → docmaid-341315844836.asia-south1.run.app   │    │
│  │  CNAME: www.getdocmaid.com → getdocmaid.com                         │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                     │                                        │
│                                     ▼                                        │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │                    CLOUDFLARE WORKER (docmaid-proxy2)                │    │
│  │                                                                      │    │
│  │  • Intercepts all requests to getdocmaid.com/*                      │    │
│  │  • Rewrites Host header to Cloud Run hostname                        │    │
│  │  • Sets X-Forwarded-Host for proper URL generation                   │    │
│  │  • Rewrites redirect URLs back to custom domain                      │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
│                                     │                                        │
│                          SSL/TLS: Full (strict)                              │
└─────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                           GOOGLE CLOUD RUN                                   │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │  Service: docmaid                                                    │    │
│  │  Region: asia-south1                                                 │    │
│  │  URL: docmaid-341315844836.asia-south1.run.app                      │    │
│  │                                                                      │    │
│  │  Environment Variables (from Secret Manager):                        │    │
│  │  • NEXTAUTH_URL = https://getdocmaid.com                            │    │
│  │  • NEXTAUTH_SECRET = [secret]                                        │    │
│  │  • GOOGLE_CLIENT_ID = [from OAuth credentials]                       │    │
│  │  • GOOGLE_CLIENT_SECRET = [from OAuth credentials]                   │    │
│  │  • DATABASE_URL = [Supabase connection string]                       │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                              EXTERNAL SERVICES                               │
│                                                                              │
│  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐          │
│  │   Google OAuth   │  │     Supabase     │  │   Google APIs    │          │
│  │                  │  │    (Database)    │  │  (Docs, Drive)   │          │
│  └──────────────────┘  └──────────────────┘  └──────────────────┘          │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## Component Details

### 1. Cloudflare DNS

**Location:** https://dash.cloudflare.com → getdocmaid.com → DNS

| Type  | Name             | Content                                      | Proxy   |
|-------|------------------|----------------------------------------------|---------|
| CNAME | getdocmaid.com   | docmaid-341315844836.asia-south1.run.app     | Proxied |
| CNAME | www              | getdocmaid.com                               | Proxied |

**Why Proxied (Orange Cloud)?**
- Enables Cloudflare Worker to intercept requests
- Provides SSL/TLS termination
- Adds DDoS protection and CDN caching

---

### 2. Cloudflare Worker

**Location:** https://dash.cloudflare.com → Workers & Pages → docmaid-proxy2

**Purpose:** Cloud Run in `asia-south1` region doesn't support native domain mapping. The worker acts as a reverse proxy.

**Worker Code:**
```javascript
export default {
  async fetch(request) {
    const url = new URL(request.url);
    const originalHost = url.hostname;
    url.hostname = "docmaid-341315844836.asia-south1.run.app";

    const headers = new Headers(request.headers);
    headers.set("Host", "docmaid-341315844836.asia-south1.run.app");
    headers.set("X-Forwarded-Host", originalHost);
    headers.set("X-Forwarded-Proto", "https");

    const modifiedRequest = new Request(url.toString(), {
      method: request.method,
      headers: headers,
      body: request.body,
      redirect: "manual",
    });

    const response = await fetch(modifiedRequest);

    // Rewrite redirects to use custom domain
    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("Location");
      if (location) {
        const newLocation = location.replace(
          "docmaid-341315844836.asia-south1.run.app",
          originalHost
        );
        const newHeaders = new Headers(response.headers);
        newHeaders.set("Location", newLocation);
        return new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers: newHeaders,
        });
      }
    }
    return response;
  },
};
```

**Worker Routes:**
| Route                    | Worker         |
|--------------------------|----------------|
| getdocmaid.com/*         | docmaid-proxy2 |
| www.getdocmaid.com/*     | docmaid-proxy2 |

---

### 3. Cloudflare SSL/TLS

**Location:** https://dash.cloudflare.com → getdocmaid.com → SSL/TLS

**Setting:** Full (strict)

This means:
- Cloudflare → User: HTTPS (Cloudflare certificate)
- Cloudflare → Cloud Run: HTTPS (Cloud Run certificate)

---

### 4. Google Cloud Run

**Location:** https://console.cloud.google.com/run

| Property | Value |
|----------|-------|
| Service Name | docmaid |
| Region | asia-south1 |
| URL | https://docmaid-341315844836.asia-south1.run.app |
| Memory | 512 MiB |
| CPU | 1 |
| Min Instances | 0 |
| Max Instances | 100 |

---

### 5. GCP Secret Manager

**Location:** https://console.cloud.google.com/security/secret-manager

| Secret Name | Value | Description |
|-------------|-------|-------------|
| NEXTAUTH_URL | https://getdocmaid.com | Base URL for NextAuth.js |
| NEXTAUTH_SECRET | [hidden] | JWT signing secret |
| GOOGLE_CLIENT_ID | [hidden] | OAuth client ID |
| GOOGLE_CLIENT_SECRET | [hidden] | OAuth client secret |
| DATABASE_URL | [hidden] | Supabase PostgreSQL connection |

---

### 6. Google OAuth Credentials

**Location:** https://console.cloud.google.com/apis/credentials

**Authorized JavaScript Origins:**
- https://docmaid-341315844836.asia-south1.run.app
- http://localhost:3000
- https://getdocmaid.com

**Authorized Redirect URIs:**
- http://localhost:3000/api/auth/callback/google
- https://docmaid-341315844836.asia-south1.run.app/api/auth/callback/google
- https://getdocmaid.com/api/auth/callback/google

---

### 7. Google OAuth Consent Screen

**Location:** https://console.cloud.google.com/apis/credentials/consent

| Field | Value |
|-------|-------|
| App name | Docmaid |
| App homepage | https://getdocmaid.com |
| Privacy policy | https://getdocmaid.com/privacy |
| Terms of service | https://getdocmaid.com/terms |
| Authorized domains | getdocmaid.com |

---

## Request Flow

```
1. User visits https://getdocmaid.com/dashboard

2. DNS Resolution:
   getdocmaid.com → Cloudflare (proxied)

3. Cloudflare Worker Intercepts:
   - Original: GET https://getdocmaid.com/dashboard
   - Modified: GET https://docmaid-341315844836.asia-south1.run.app/dashboard
   - Headers added:
     - Host: docmaid-341315844836.asia-south1.run.app
     - X-Forwarded-Host: getdocmaid.com
     - X-Forwarded-Proto: https

4. Cloud Run Processes Request:
   - Next.js app handles the request
   - Uses NEXTAUTH_URL for generating OAuth URLs

5. Response Returned:
   - If redirect (3xx), worker rewrites Location header
   - Response sent back through Cloudflare to user
```

---

## OAuth Flow

```
1. User clicks "Sign in with Google"
   → App redirects to Google OAuth
   → redirect_uri = https://getdocmaid.com/api/auth/callback/google

2. User authenticates with Google
   → Google redirects to callback URL

3. Cloudflare Worker intercepts callback
   → Forwards to Cloud Run with proper headers

4. NextAuth.js processes callback
   → Creates session
   → Redirects to dashboard

5. Worker rewrites redirect URL
   → User sees https://getdocmaid.com/dashboard
```

---

## Debugging Guide

### Issue: Site returns 404

**Check 1: Is Cloud Run running?**
```bash
curl -I https://docmaid-341315844836.asia-south1.run.app
# Should return HTTP 200
```

**Check 2: Is Cloudflare Worker deployed?**
- Go to: https://dash.cloudflare.com → Workers & Pages → docmaid-proxy2
- Check "Last deployed" timestamp

**Check 3: Are Worker Routes configured?**
- Go to: https://dash.cloudflare.com → getdocmaid.com → Workers Routes
- Should see routes for `getdocmaid.com/*` and `www.getdocmaid.com/*`

---

### Issue: OAuth callback fails

**Check 1: NEXTAUTH_URL is correct**
- Go to: GCP Secret Manager → NEXTAUTH_URL
- Should be: `https://getdocmaid.com` (no trailing slash)

**Check 2: OAuth redirect URIs include custom domain**
- Go to: GCP → APIs & Services → Credentials → OAuth Client
- Check: `https://getdocmaid.com/api/auth/callback/google` is listed

**Check 3: Cloud Run has latest secrets**
- Redeploy Cloud Run service to pick up new secret values:
  1. Go to: https://console.cloud.google.com/run
  2. Click docmaid → Edit & Deploy New Revision → Deploy

---

### Issue: SSL/Certificate errors

**Check 1: Cloudflare SSL mode**
- Go to: Cloudflare → SSL/TLS → Overview
- Should be: "Full (strict)"

**Check 2: DNS is proxied**
- Go to: Cloudflare → DNS
- Orange cloud should be ON for both records

---

### Issue: Slow response times

**Check 1: Cloud Run cold starts**
- Set minimum instances > 0 in Cloud Run settings

**Check 2: Cloudflare caching**
- Go to: Cloudflare → Caching → Configuration
- Enable caching for static assets

---

## How to Update Components

### Update Worker Code

**Option 1: Via Dashboard**
1. Go to: https://dash.cloudflare.com → Workers & Pages → docmaid-proxy2
2. Click "Edit code"
3. Modify and click "Deploy"

**Option 2: Via API**
```bash
# Create API token at https://dash.cloudflare.com/profile/api-tokens
# Use "Edit Cloudflare Workers" template

curl -X PUT "https://api.cloudflare.com/client/v4/accounts/139056b277a97659e3dbbc6e4b317daa/workers/scripts/docmaid-proxy2" \
  -H "Authorization: Bearer YOUR_API_TOKEN" \
  -F "worker.js=@worker.js;type=application/javascript+module" \
  -F 'metadata={"main_module": "worker.js"};type=application/json'
```

---

### Update Environment Variables

1. Go to: https://console.cloud.google.com/security/secret-manager
2. Click on the secret to update
3. Click "+ New Version"
4. Enter new value
5. **Important:** Redeploy Cloud Run to pick up changes

---

### Update OAuth Settings

1. Go to: https://console.cloud.google.com/apis/credentials
2. Click your OAuth 2.0 Client ID
3. Update JavaScript origins or redirect URIs
4. Click Save

---

### Redeploy Cloud Run

**Via Console:**
1. Go to: https://console.cloud.google.com/run
2. Click docmaid
3. Click "Edit & Deploy New Revision"
4. Click "Deploy"

**Via CLI:**
```bash
gcloud run services update docmaid --region asia-south1
```

---

## Important URLs

| Resource | URL |
|----------|-----|
| Production Site | https://getdocmaid.com |
| Cloud Run Direct | https://docmaid-341315844836.asia-south1.run.app |
| Cloudflare Dashboard | https://dash.cloudflare.com |
| GCP Console | https://console.cloud.google.com |
| GCP Secret Manager | https://console.cloud.google.com/security/secret-manager |
| GCP OAuth Credentials | https://console.cloud.google.com/apis/credentials |
| Google Search Console | https://search.google.com/search-console |

---

## Account IDs & Identifiers

| Service | Identifier |
|---------|------------|
| Cloudflare Account ID | 139056b277a97659e3dbbc6e4b317daa |
| GCP Project | docmaid (or check console) |
| Cloud Run Service | docmaid |
| Cloud Run Region | asia-south1 |
| Worker Name | docmaid-proxy2 |

---

## Security Notes

1. **Never commit API tokens or secrets to git**
2. **Delete Cloudflare API tokens after use**
3. **Use GCP Secret Manager for all sensitive values**
4. **Keep OAuth credentials secure**
5. **Regularly rotate NEXTAUTH_SECRET**

---

## Cost Breakdown

| Service | Cost |
|---------|------|
| Cloudflare (Free Plan) | $0/month |
| Cloudflare Workers (Free) | 100,000 requests/day free |
| Cloud Run | Pay per use (~$0-5/month for low traffic) |
| Domain (getdocmaid.com) | ~$10/year |

---

*Last updated: February 24, 2026*
