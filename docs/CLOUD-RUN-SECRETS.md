# Cloud Run Secrets Configuration Guide

Step-by-step guide for configuring secrets and environment variables in Google Cloud Run for Docmaid.

## Table of Contents

- [Overview](#overview)
- [Prerequisites](#prerequisites)
- [Step 1: Create Secrets in Secret Manager](#step-1-create-secrets-in-secret-manager)
- [Step 2: Grant Permissions](#step-2-grant-permissions)
- [Step 3: Reference Secrets in Cloud Run](#step-3-reference-secrets-in-cloud-run)
- [Step 4: Add Environment Variables](#step-4-add-environment-variables)
- [Step 5: Deploy](#step-5-deploy)
- [Verification](#verification)
- [Common Mistakes](#common-mistakes)
- [Troubleshooting](#troubleshooting)

---

## Overview

Docmaid requires 5 secrets and 2 environment variables to run in production:

**Secrets (sensitive - stored in Secret Manager):**
| Secret | Purpose |
|--------|---------|
| `NEXTAUTH_SECRET` | Encrypts session tokens |
| `NEXTAUTH_URL` | Your app's public URL |
| `DATABASE_URL` | Neon PostgreSQL connection string |
| `GOOGLE_CLIENT_ID` | OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | OAuth client secret |

**Environment Variables (non-sensitive):**
| Variable | Value | Purpose |
|----------|-------|---------|
| `NODE_ENV` | `production` | Enables production mode |
| `CHROMIUM_DISABLE_SANDBOX` | `true` | Required for Mermaid rendering |

---

## Prerequisites

Before starting, ensure you have:
- [ ] Google Cloud project with billing enabled
- [ ] Neon database created (see [NEON-SETUP.md](./NEON-SETUP.md))
- [ ] Google OAuth credentials created (see [DEPLOYMENT.md](./DEPLOYMENT.md))
- [ ] Cloud Run service created

---

## Step 1: Create Secrets in Secret Manager

### Via Console

1. Go to **Google Cloud Console** → **Security** → **Secret Manager**
2. Click **"+ Create Secret"**
3. For each secret:

#### Secret 1: NEXTAUTH_SECRET
```
Name: NEXTAUTH_SECRET
Secret value: [Generate with: openssl rand -base64 32]
```

#### Secret 2: NEXTAUTH_URL
```
Name: NEXTAUTH_URL
Secret value: https://your-service-name-xxxxx.asia-south1.run.app
```
> Note: Update this after first deployment with your actual Cloud Run URL

#### Secret 3: DATABASE_URL
```
Name: DATABASE_URL
Secret value: postgresql://user:password@ep-xxx.region.aws.neon.tech/neondb?sslmode=require
```

#### Secret 4: GOOGLE_CLIENT_ID
```
Name: GOOGLE_CLIENT_ID
Secret value: xxxxx.apps.googleusercontent.com
```

#### Secret 5: GOOGLE_CLIENT_SECRET
```
Name: GOOGLE_CLIENT_SECRET
Secret value: GOCSPX-xxxxx
```

### Via CLI

```bash
# Generate and create NEXTAUTH_SECRET
openssl rand -base64 32 | tr -d '\n' | gcloud secrets create NEXTAUTH_SECRET --data-file=-

# Create other secrets
echo -n "https://your-cloud-run-url" | gcloud secrets create NEXTAUTH_URL --data-file=-

echo -n "postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require" | gcloud secrets create DATABASE_URL --data-file=-

echo -n "your-client-id.apps.googleusercontent.com" | gcloud secrets create GOOGLE_CLIENT_ID --data-file=-

echo -n "GOCSPX-your-secret" | gcloud secrets create GOOGLE_CLIENT_SECRET --data-file=-
```

---

## Step 2: Grant Permissions

Cloud Run needs permission to access secrets.

### Via Console

1. Go to **IAM & Admin** → **IAM**
2. Find the service account: `PROJECT_NUMBER-compute@developer.gserviceaccount.com`
3. Click **Edit** (pencil icon)
4. Click **"+ Add Another Role"**
5. Select **"Secret Manager Secret Accessor"**
6. Click **Save**

### Via CLI

```bash
# Get project number
PROJECT_NUMBER=$(gcloud projects describe $(gcloud config get-value project) --format='value(projectNumber)')

# Grant access to all secrets
for SECRET in NEXTAUTH_SECRET NEXTAUTH_URL DATABASE_URL GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET; do
  gcloud secrets add-iam-policy-binding $SECRET \
    --member="serviceAccount:${PROJECT_NUMBER}-compute@developer.gserviceaccount.com" \
    --role="roles/secretmanager.secretAccessor"
done
```

---

## Step 3: Reference Secrets in Cloud Run

This is the critical step where most mistakes happen.

### Via Console

1. Go to **Cloud Run** → Click on your service (`docmaid`)
2. Click **"Edit & Deploy New Revision"**
3. Scroll down to **"Container(s), Volumes, Networking, Security"**
4. Expand it and click **"Variables & Secrets"** tab

#### Important: Two Sections

```
┌─────────────────────────────────────────────────────────────┐
│ Variables & Secrets                                          │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│ Environment variables          ← For non-sensitive values   │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ + Add variable                                          │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
│ Secrets exposed as environment variables  ← For secrets!    │
│ ┌─────────────────────────────────────────────────────────┐ │
│ │ + Reference a secret                                    │ │
│ └─────────────────────────────────────────────────────────┘ │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

#### Add Each Secret

Click **"+ Reference a secret"** and add each:

**Secret 1:**
```
Name:    NEXTAUTH_SECRET
Secret:  NEXTAUTH_SECRET (select from dropdown)
Version: latest
```

**Secret 2:**
```
Name:    NEXTAUTH_URL
Secret:  NEXTAUTH_URL (select from dropdown)
Version: latest
```

**Secret 3:**
```
Name:    DATABASE_URL
Secret:  DATABASE_URL (select from dropdown)
Version: latest
```

**Secret 4:**
```
Name:    GOOGLE_CLIENT_ID
Secret:  GOOGLE_CLIENT_ID (select from dropdown)
Version: latest
```

**Secret 5:**
```
Name:    GOOGLE_CLIENT_SECRET
Secret:  GOOGLE_CLIENT_SECRET (select from dropdown)
Version: latest
```

#### Final Result Should Look Like:

```
┌─────────────────────────────────────────────────────────────┐
│ Secrets exposed as environment variables                     │
├──────────────────┬─────────────────────┬───────────┬────────┤
│ Name             │ Secret              │ Version   │        │
├──────────────────┼─────────────────────┼───────────┼────────┤
│ NEXTAUTH_SECRET  │ NEXTAUTH_SECRET     │ latest    │ 🗑️     │
│ NEXTAUTH_URL     │ NEXTAUTH_URL        │ latest    │ 🗑️     │
│ DATABASE_URL     │ DATABASE_URL        │ latest    │ 🗑️     │
│ GOOGLE_CLIENT_ID │ GOOGLE_CLIENT_ID    │ latest    │ 🗑️     │
│ GOOGLE_CLIENT_.. │ GOOGLE_CLIENT_SE..  │ latest    │ 🗑️     │
└──────────────────┴─────────────────────┴───────────┴────────┘
```

---

## Step 4: Add Environment Variables

In the **"Environment variables"** section (NOT secrets), click **"+ Add variable"**:

**Variable 1:**
```
Name:  NODE_ENV
Value: production
```

**Variable 2:**
```
Name:  CHROMIUM_DISABLE_SANDBOX
Value: true
```

#### Final Environment Variables:

```
┌─────────────────────────────────────────────────────────────┐
│ Environment variables                                        │
├────────────────────────────┬────────────────────────────────┤
│ Name                       │ Value                          │
├────────────────────────────┼────────────────────────────────┤
│ NODE_ENV                   │ production                     │
│ CHROMIUM_DISABLE_SANDBOX   │ true                           │
└────────────────────────────┴────────────────────────────────┘
```

---

## Step 5: Deploy

1. Review your configuration:
   - **5 secrets** in "Secrets exposed as environment variables"
   - **2 variables** in "Environment variables"
   - All versions set to `latest`
   - No red error messages

2. Click **"Deploy"** button at the bottom

3. Wait for deployment to complete (1-2 minutes)

---

## Verification

### Check Logs

After deployment, verify secrets are loaded:

1. Go to **Cloud Run** → `docmaid` → **Logs**
2. Look for any `NO_SECRET` or `NEXTAUTH` errors
3. If no errors, try accessing your app

### Test Authentication

1. Visit your Cloud Run URL
2. Click "Get Started" or "Sign In"
3. You should be redirected to Google OAuth
4. After login, you should reach the dashboard

### CLI Verification

```bash
# Check environment variables are set
gcloud run services describe docmaid \
  --region asia-south1 \
  --format="yaml(spec.template.spec.containers[0].env)"
```

Expected output should show all 7 variables (5 secrets + 2 env vars).

---

## Common Mistakes

### ❌ Mistake 1: Adding secrets as plain text

**Wrong:**
```
Environment variables:
  Name: NEXTAUTH_SECRET
  Value: NEXTAUTH_SECRET    ← This is literal text, not the secret!
```

**Correct:**
```
Secrets exposed as environment variables:
  Name: NEXTAUTH_SECRET
  Secret: NEXTAUTH_SECRET   ← References Secret Manager
  Version: latest
```

### ❌ Mistake 2: Wrong section

**Wrong:** Adding secrets in "Environment variables" section

**Correct:** Add secrets in "Secrets exposed as environment variables" section

### ❌ Mistake 3: Version not set to latest

**Wrong:** Version: `1` or empty

**Correct:** Version: `latest`

### ❌ Mistake 4: Duplicate names

**Error:** "Name must be unique. The name should be different from the names of other environment variables."

**Fix:** Delete any duplicate entries in both sections

### ❌ Mistake 5: Missing permissions

**Error:** "Permission denied" or secret not accessible

**Fix:** Grant "Secret Manager Secret Accessor" role to the compute service account

---

## Troubleshooting

### Error: NO_SECRET

```
[next-auth][error][NO_SECRET]
Please define a `secret` in production.
```

**Cause:** `NEXTAUTH_SECRET` is not being passed to the app

**Fix:**
1. Verify secret exists in Secret Manager
2. Verify it's referenced in Cloud Run (not as plain text)
3. Verify permissions are granted
4. Redeploy

### Error: Invalid database connection

```
PrismaClientInitializationError: Can't reach database server
```

**Cause:** `DATABASE_URL` is incorrect or not set

**Fix:**
1. Verify Neon connection string is correct
2. Ensure `?sslmode=require` is in the URL
3. Check secret is referenced in Cloud Run

### Error: OAuth redirect mismatch

```
Error 400: redirect_uri_mismatch
```

**Cause:** Cloud Run URL not in OAuth authorized URIs

**Fix:**
1. Go to Google Cloud Console → APIs & Services → Credentials
2. Add your Cloud Run URL to:
   - Authorized JavaScript origins
   - Authorized redirect URIs

### Checking Secret Values

```bash
# View a secret value (be careful - this exposes the secret!)
gcloud secrets versions access latest --secret=NEXTAUTH_SECRET

# List all secrets
gcloud secrets list

# Check secret permissions
gcloud secrets get-iam-policy NEXTAUTH_SECRET
```

---

## Quick Reference

### Required Configuration Summary

| Type | Name | Source |
|------|------|--------|
| Secret | `NEXTAUTH_SECRET` | Secret Manager |
| Secret | `NEXTAUTH_URL` | Secret Manager |
| Secret | `DATABASE_URL` | Secret Manager |
| Secret | `GOOGLE_CLIENT_ID` | Secret Manager |
| Secret | `GOOGLE_CLIENT_SECRET` | Secret Manager |
| Env Var | `NODE_ENV` | `production` |
| Env Var | `CHROMIUM_DISABLE_SANDBOX` | `true` |

### CLI Commands

```bash
# Create secret
echo -n "value" | gcloud secrets create SECRET_NAME --data-file=-

# Update secret
echo -n "new-value" | gcloud secrets versions add SECRET_NAME --data-file=-

# View secret
gcloud secrets versions access latest --secret=SECRET_NAME

# Grant access
gcloud secrets add-iam-policy-binding SECRET_NAME \
  --member="serviceAccount:ACCOUNT" \
  --role="roles/secretmanager.secretAccessor"

# Check Cloud Run config
gcloud run services describe SERVICE --region REGION --format=yaml
```

---

## Next Steps

After configuring secrets:

1. **Update NEXTAUTH_URL** - If this is your first deploy, update the secret with your actual Cloud Run URL
2. **Update OAuth URIs** - Add Cloud Run URL to Google OAuth configuration
3. **Test the app** - Verify login and document conversion work
4. **Monitor logs** - Check for any errors in Cloud Run logs
