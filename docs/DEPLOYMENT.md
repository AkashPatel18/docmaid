# Docmaid Deployment Guide

Deploy Docmaid to Google Cloud Run with Neon PostgreSQL.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Architecture Overview](#architecture-overview)
- [Step 1: Set Up Neon Database](#step-1-set-up-neon-database)
- [Step 2: Set Up Google OAuth](#step-2-set-up-google-oauth)
- [Step 3: Deploy to Cloud Run (CLI)](#step-3-deploy-to-cloud-run-cli)
- [Step 3 Alternative: Deploy via Console](#step-3-alternative-deploy-via-google-cloud-console)
- [Step 4: Post-Deployment Configuration](#step-4-post-deployment-configuration)
- [CI/CD with Cloud Build](#cicd-with-cloud-build)
- [Environment Variables Reference](#environment-variables-reference)
- [Troubleshooting](#troubleshooting)
- [Cost Estimation](#cost-estimation)

---

## Prerequisites

### Tools Required
- [Google Cloud SDK](https://cloud.google.com/sdk/docs/install) (`gcloud` CLI)
- [Docker](https://docs.docker.com/get-docker/)
- [Node.js 18+](https://nodejs.org/)

### Accounts Required
- Google Cloud Platform account with billing enabled
- [Neon](https://neon.tech) account (free tier available)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Internet                              │
└─────────────────────────┬───────────────────────────────────┘
                          │
                          ▼
┌─────────────────────────────────────────────────────────────┐
│                 Google Cloud Run                             │
│                   (Docmaid App)                              │
│                                                              │
│  ┌───────────┐  ┌───────────┐  ┌───────────┐                │
│  │  Next.js  │  │ Chromium  │  │  Prisma   │                │
│  │  Server   │  │ (Mermaid) │  │  Client   │                │
│  └───────────┘  └───────────┘  └─────┬─────┘                │
└──────────────────────────────────────┼──────────────────────┘
                                       │
        ┌──────────────────────────────┼──────────────────┐
        │                              │                   │
        ▼                              ▼                   ▼
┌───────────────┐            ┌─────────────────┐  ┌──────────────┐
│  Google APIs  │            │      Neon       │  │    Secret    │
│  - Docs API   │            │   PostgreSQL    │  │   Manager    │
│  - Drive API  │            │  (Serverless)   │  │              │
│  - OAuth 2.0  │            │                 │  │              │
└───────────────┘            └─────────────────┘  └──────────────┘
```

**Why Neon?**
- Free tier: 0.5 GB storage, 190 compute hours/month
- Serverless: Scales to zero, perfect for Cloud Run
- No setup: Just get a connection string
- Fast: Edge-optimized connections

---

## Step 1: Set Up Neon Database

### Option A: Neon Console (Recommended)

1. Go to [neon.tech](https://neon.tech) and sign up/login
2. Click **"New Project"**
3. Configure:
   - Project name: `docmaid`
   - Postgres version: `16`
   - Region: Choose closest to `asia-south1` (or your Cloud Run region)
4. Click **"Create Project"**
5. Copy the connection string (looks like):
   ```
   postgresql://username:password@ep-xxx.region.aws.neon.tech/dbname?sslmode=require
   ```

### Option B: Neon CLI

```bash
# Install Neon CLI
npm install -g neonctl

# Login
neonctl auth

# Create project
neonctl projects create --name docmaid

# Get connection string
neonctl connection-string --project-id <project-id>
```

### Run Database Migrations

```bash
# Set your Neon connection string
export DATABASE_URL="postgresql://...@ep-xxx.neon.tech/neondb?sslmode=require"

# Push schema to Neon
npx prisma db push

# Verify tables created
npx prisma studio
```

---

## Step 2: Set Up Google OAuth

### 2.1 Create OAuth Consent Screen

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Select or create a project
3. Navigate to **APIs & Services** → **OAuth consent screen**
4. Select **External** and click **Create**
5. Fill in:
   - App name: `Docmaid`
   - User support email: Your email
   - Developer contact: Your email
6. Click **Save and Continue**
7. Add scopes:
   - `email`
   - `profile`
   - `openid`
   - `https://www.googleapis.com/auth/documents`
   - `https://www.googleapis.com/auth/drive.file`
8. Click **Save and Continue** through remaining steps

### 2.2 Create OAuth Credentials

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth client ID**
3. Select **Web application**
4. Name: `Docmaid Web`
5. Authorized JavaScript origins:
   ```
   http://localhost:3000
   ```
6. Authorized redirect URIs:
   ```
   http://localhost:3000/api/auth/callback/google
   ```
7. Click **Create**
8. **Save the Client ID and Client Secret** - you'll need these!

### 2.3 Enable Required APIs

```bash
gcloud services enable \
  docs.googleapis.com \
  drive.googleapis.com \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  secretmanager.googleapis.com
```

---

## Step 3: Deploy to Cloud Run (CLI)

### 3.1 Authenticate and Configure

```bash
# Login to GCP
gcloud auth login

# Set project
export GCP_PROJECT_ID="your-project-id"
gcloud config set project $GCP_PROJECT_ID

# Configure Docker for GCR
gcloud auth configure-docker
```

### 3.2 Create Secrets

```bash
# Generate NextAuth secret
NEXTAUTH_SECRET=$(openssl rand -base64 32)

# Create secrets in Secret Manager
echo -n "$NEXTAUTH_SECRET" | gcloud secrets create NEXTAUTH_SECRET --data-file=-

echo -n "your-google-client-id" | gcloud secrets create GOOGLE_CLIENT_ID --data-file=-

echo -n "your-google-client-secret" | gcloud secrets create GOOGLE_CLIENT_SECRET --data-file=-

echo -n "postgresql://...@ep-xxx.neon.tech/neondb?sslmode=require" | gcloud secrets create DATABASE_URL --data-file=-

# Placeholder for NEXTAUTH_URL (update after first deploy)
echo -n "https://placeholder.run.app" | gcloud secrets create NEXTAUTH_URL --data-file=-
```

### 3.3 Grant Permissions to Cloud Run

```bash
PROJECT_NUMBER=$(gcloud projects describe $GCP_PROJECT_ID --format='value(projectNumber)')
SERVICE_ACCOUNT="$PROJECT_NUMBER-compute@developer.gserviceaccount.com"

for SECRET in NEXTAUTH_SECRET GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET DATABASE_URL NEXTAUTH_URL; do
  gcloud secrets add-iam-policy-binding $SECRET \
    --member="serviceAccount:$SERVICE_ACCOUNT" \
    --role="roles/secretmanager.secretAccessor"
done
```

### 3.4 Build and Deploy

```bash
# Build Docker image
docker build -t gcr.io/$GCP_PROJECT_ID/docmaid:latest .

# Push to Container Registry
docker push gcr.io/$GCP_PROJECT_ID/docmaid:latest

# Deploy to Cloud Run
gcloud run deploy docmaid \
  --image gcr.io/$GCP_PROJECT_ID/docmaid:latest \
  --region asia-south1 \
  --platform managed \
  --allow-unauthenticated \
  --memory 2Gi \
  --cpu 2 \
  --min-instances 0 \
  --max-instances 5 \
  --set-env-vars "NODE_ENV=production,CHROMIUM_DISABLE_SANDBOX=true" \
  --set-secrets "NEXTAUTH_SECRET=NEXTAUTH_SECRET:latest,GOOGLE_CLIENT_ID=GOOGLE_CLIENT_ID:latest,GOOGLE_CLIENT_SECRET=GOOGLE_CLIENT_SECRET:latest,DATABASE_URL=DATABASE_URL:latest,NEXTAUTH_URL=NEXTAUTH_URL:latest"
```

### 3.5 Get Your URL and Update Secrets

```bash
# Get the deployed URL
CLOUD_RUN_URL=$(gcloud run services describe docmaid --region asia-south1 --format='value(status.url)')
echo "Deployed at: $CLOUD_RUN_URL"

# Update NEXTAUTH_URL with actual URL
echo -n "$CLOUD_RUN_URL" | gcloud secrets versions add NEXTAUTH_URL --data-file=-

# Redeploy to pick up new secret
gcloud run services update docmaid --region asia-south1
```

---

## Step 3 Alternative: Deploy via Google Cloud Console

This method uses the Cloud Console UI entirely - no CLI required.

### 3A.1 Enable Required APIs

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Navigate to **APIs & Services** → **Enabled APIs & Services**
3. Click **+ Enable APIs and Services**
4. Search and enable each:
   - Cloud Run Admin API
   - Cloud Build API
   - Secret Manager API
   - Google Docs API
   - Google Drive API
   - Artifact Registry API

### 3A.2 Create Secrets in Secret Manager

1. Go to **Security** → **Secret Manager**
2. Click **+ Create Secret** for each:

| Secret Name | Value | How to Get |
|-------------|-------|------------|
| `NEXTAUTH_SECRET` | Random string | Run `openssl rand -base64 32` in terminal |
| `GOOGLE_CLIENT_ID` | `xxx.apps.googleusercontent.com` | From OAuth credentials page |
| `GOOGLE_CLIENT_SECRET` | `GOCSPX-xxx` | From OAuth credentials page |
| `DATABASE_URL` | `postgresql://...` | From Neon dashboard |
| `NEXTAUTH_URL` | `https://placeholder.run.app` | Update after deployment |

For each secret:
- Enter the **Name**
- Paste the **Secret value**
- Leave all other settings as default
- Click **Create Secret**

### 3A.3 Grant Secret Access to Cloud Run

1. Go to **IAM & Admin** → **IAM**
2. Find the service account ending in `@developer.gserviceaccount.com`
   - Usually: `PROJECT_NUMBER-compute@developer.gserviceaccount.com`
3. Click the **pencil icon** to edit
4. Click **+ Add Another Role**
5. Select **Secret Manager Secret Accessor**
6. Click **Save**

### 3A.4 Deploy to Cloud Run from GitHub

1. Go to **Cloud Run** in the console
2. Click **Create Service**
3. Select **"Continuously deploy from a repository"**
4. Click **"Set up with Cloud Build"**

**Connect Repository:**
1. Select **GitHub** as the repository provider
2. Click **Authenticate** and authorize Google Cloud Build
3. Select your GitHub account
4. Find and select your **docmaid** repository
5. Check the consent checkbox
6. Click **Next**

**Configure Build:**
1. Branch: `^main$` (or your default branch)
2. Build Type: Select **Dockerfile**
3. Source location: `/Dockerfile`
4. Click **Save**

**Configure Service:**
1. Service name: `docmaid`
2. Region: `asia-south1` (or your preferred region)
3. Authentication: Select **"Allow unauthenticated invocations"**

**Expand "Container(s), Volumes, Networking, Security":**

**Container tab:**
- Memory: `2 GiB`
- CPU: `2`
- Request timeout: `300` seconds
- Maximum concurrent requests: `80`

**Variables & Secrets tab:**

*Environment Variables:*
| Name | Value |
|------|-------|
| `NODE_ENV` | `production` |
| `CHROMIUM_DISABLE_SANDBOX` | `true` |

*Secrets (click "Reference a Secret" for each):*
| Secret | Reference method | Name |
|--------|------------------|------|
| `NEXTAUTH_SECRET` | Exposed as environment variable | `NEXTAUTH_SECRET` |
| `DATABASE_URL` | Exposed as environment variable | `DATABASE_URL` |
| `GOOGLE_CLIENT_ID` | Exposed as environment variable | `GOOGLE_CLIENT_ID` |
| `GOOGLE_CLIENT_SECRET` | Exposed as environment variable | `GOOGLE_CLIENT_SECRET` |
| `NEXTAUTH_URL` | Exposed as environment variable | `NEXTAUTH_URL` |

For each secret:
1. Click **"Reference a Secret"**
2. Select the secret from dropdown
3. Reference method: **"Exposed as environment variable"**
4. Environment variable name: Same as secret name
5. Version: **latest**

7. Click **Create**

The first build will start automatically. Wait 3-5 minutes for completion.

### 3A.5 Update NEXTAUTH_URL Secret

After deployment completes:

1. Copy your Cloud Run URL from the service details page
   - Format: `https://docmaid-XXXXXXXX-XX.a.run.app`

2. Go to **Secret Manager** → click on `NEXTAUTH_URL`

3. Click **+ New Version**

4. Paste your Cloud Run URL (no trailing slash)

5. Click **Add New Version**

6. Go back to **Cloud Run** → `docmaid`

7. Click **Edit & Deploy New Revision**

8. Scroll down and click **Deploy** (no changes needed, just redeploy to pick up new secret)

### 3A.6 Verify Deployment

1. Click the URL at the top of your Cloud Run service page
2. You should see the Docmaid landing page
3. Click "Get Started" to test Google OAuth login

### Visual Guide: Secret Reference Setup

```
┌─────────────────────────────────────────────────────────────┐
│ Variables & Secrets                                          │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│ Environment variables                                        │
│ ┌──────────────────────────┬───────────────────────────────┐│
│ │ Name                     │ Value                         ││
│ ├──────────────────────────┼───────────────────────────────┤│
│ │ NODE_ENV                 │ production                    ││
│ │ CHROMIUM_DISABLE_SANDBOX │ true                          ││
│ └──────────────────────────┴───────────────────────────────┘│
│                                                              │
│ Secrets                                         [+ Reference]│
│ ┌────────────────────┬─────────────┬─────────────┬─────────┐│
│ │ Secret             │ Method      │ Env Var     │ Version ││
│ ├────────────────────┼─────────────┼─────────────┼─────────┤│
│ │ NEXTAUTH_SECRET    │ Env var     │ NEXTAUTH_...│ latest  ││
│ │ DATABASE_URL       │ Env var     │ DATABASE_...│ latest  ││
│ │ GOOGLE_CLIENT_ID   │ Env var     │ GOOGLE_CL...│ latest  ││
│ │ GOOGLE_CLIENT_SE...│ Env var     │ GOOGLE_CL...│ latest  ││
│ │ NEXTAUTH_URL       │ Env var     │ NEXTAUTH_...│ latest  ││
│ └────────────────────┴─────────────┴─────────────┴─────────┘│
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## Step 4: Post-Deployment Configuration

### Update OAuth Redirect URIs

1. Go to [Google Cloud Console Credentials](https://console.cloud.google.com/apis/credentials)
2. Click on your OAuth client
3. Add to **Authorized JavaScript origins**:
   ```
   https://docmaid-XXXXX-uc.a.run.app
   ```
4. Add to **Authorized redirect URIs**:
   ```
   https://docmaid-XXXXX-uc.a.run.app/api/auth/callback/google
   ```
5. Click **Save**

### Verify Deployment

```bash
# Check service status
gcloud run services describe docmaid --region asia-south1

# View logs
gcloud run services logs read docmaid --region asia-south1 --limit 50

# Test the endpoint
curl -I https://docmaid-XXXXX-uc.a.run.app
```

### Set Up Custom Domain (Optional)

1. Go to **Cloud Run** → `docmaid` → **Manage Custom Domains**
2. Click **Add Mapping**
3. Enter your domain
4. Follow DNS verification steps
5. Update OAuth credentials with custom domain

---

## CI/CD with Cloud Build

The included `cloudbuild.yaml` automatically builds and deploys on push to main.

### Manual Trigger

```bash
gcloud builds submit --config=cloudbuild.yaml
```

### View Build History

```bash
gcloud builds list --limit 10
```

---

## Environment Variables Reference

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | Neon PostgreSQL connection string | `postgresql://user:pass@ep-xxx.neon.tech/db?sslmode=require` |
| `NEXTAUTH_URL` | Your app's public URL | `https://docmaid-xxx.run.app` |
| `NEXTAUTH_SECRET` | Random secret for sessions | `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` | OAuth client ID | `xxx.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | OAuth client secret | `GOCSPX-xxx` |
| `NODE_ENV` | Environment | `production` |
| `CHROMIUM_DISABLE_SANDBOX` | Required for Cloud Run | `true` |

---

## Troubleshooting

### "OAuth redirect_uri_mismatch"

- Ensure redirect URI in Google Console matches exactly:
  `https://your-url/api/auth/callback/google`
- Protocol must be `https://`
- No trailing slash

### "NEXTAUTH_URL is not set"

```bash
# Verify secret exists
gcloud secrets versions access latest --secret=NEXTAUTH_URL

# Update if needed
echo -n "https://your-actual-url" | gcloud secrets versions add NEXTAUTH_URL --data-file=-
```

### "Database connection failed"

```bash
# Test Neon connection locally
DATABASE_URL="your-neon-url" npx prisma db pull

# Check if sslmode=require is in the URL
```

### "Container failed to start"

```bash
# Check logs
gcloud run services logs read docmaid --region asia-south1 --limit 100

# Common fixes:
# - Increase memory to 2Gi
# - Ensure CHROMIUM_DISABLE_SANDBOX=true
# - Check all secrets are set
```

### "Mermaid diagrams not rendering"

- Ensure `CHROMIUM_DISABLE_SANDBOX=true`
- Memory must be at least 2Gi
- Check Chromium is in Docker image

### Useful Debug Commands

```bash
# Real-time logs
gcloud run services logs tail docmaid --region asia-south1

# List all secrets
gcloud secrets list

# Update a secret
echo -n "new-value" | gcloud secrets versions add SECRET_NAME --data-file=-

# Force redeploy
gcloud run services update docmaid --region asia-south1
```

---

## Cost Estimation

### Monthly Costs (Low Traffic)

| Service | Tier | Cost |
|---------|------|------|
| Cloud Run | Pay per use, scales to 0 | $0-5 |
| Neon | Free tier (0.5GB) | $0 |
| Secret Manager | 5 secrets | $0.03 |
| Container Registry | ~500MB | $0.05 |
| **Total** | | **~$0-5/month** |

### Scaling Costs

| Traffic | Cloud Run | Total |
|---------|-----------|-------|
| 1K requests/month | ~$0 | ~$0 |
| 10K requests/month | ~$2 | ~$2 |
| 100K requests/month | ~$15 | ~$15 |

### Cost Optimization

- Cloud Run scales to zero when idle
- Neon free tier is generous for small apps
- Set `--max-instances 5` to limit scaling

---

## Quick Reference

### First-Time Deploy

```bash
# 1. Set up Neon (neon.tech) and get connection string
# 2. Set up OAuth credentials in Google Cloud Console
# 3. Run:

export GCP_PROJECT_ID="your-project"
./scripts/setup-gcp.sh

# 4. Update secrets with real values
# 5. Deploy:

./deploy.sh
```

### Subsequent Deploys

```bash
./deploy.sh
```

### Rollback

```bash
gcloud run services update-traffic docmaid \
  --region asia-south1 \
  --to-revisions PREVIOUS_REVISION=100
```

---

## Local Development

```bash
# Start PostgreSQL
docker-compose up -d

# Set up environment
cp .env.example .env
# Edit .env with your values

# Push schema
npx prisma db push

# Start dev server
npm run dev
```
