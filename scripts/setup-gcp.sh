#!/bin/bash
#
# Docmaid GCP Setup Script (with Neon PostgreSQL)
# Run this once to set up GCP resources for deployment
#
# Prerequisites:
# 1. Create a Neon database at https://neon.tech
# 2. Have your Google OAuth credentials ready
#
# Usage: ./scripts/setup-gcp.sh PROJECT_ID
#

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuration
PROJECT_ID=${1:-${GCP_PROJECT_ID}}
REGION="asia-south1"

if [ -z "$PROJECT_ID" ]; then
  echo -e "${RED}Error: No project ID specified${NC}"
  echo ""
  echo "Usage: ./scripts/setup-gcp.sh PROJECT_ID"
  echo ""
  echo "Or set GCP_PROJECT_ID environment variable:"
  echo "  export GCP_PROJECT_ID=your-project-id"
  echo "  ./scripts/setup-gcp.sh"
  exit 1
fi

echo -e "${GREEN}╔════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║     Docmaid GCP Setup (Neon DB)        ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════╝${NC}"
echo ""
echo -e "Project ID: ${YELLOW}$PROJECT_ID${NC}"
echo -e "Region:     ${YELLOW}$REGION${NC}"
echo ""
echo -e "${BLUE}Prerequisites:${NC}"
echo "  1. Neon database created at https://neon.tech"
echo "  2. Google OAuth credentials from Cloud Console"
echo ""

# Check for required inputs
read -p "Do you have your Neon DATABASE_URL ready? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
  echo ""
  echo "Please create a Neon database first:"
  echo "  1. Go to https://neon.tech"
  echo "  2. Create a new project"
  echo "  3. Copy the connection string"
  echo ""
  exit 0
fi

read -p "Enter your Neon DATABASE_URL: " DATABASE_URL
if [ -z "$DATABASE_URL" ]; then
  echo -e "${RED}DATABASE_URL is required${NC}"
  exit 1
fi

read -p "Do you have your Google OAuth credentials ready? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
  echo ""
  echo "Please create OAuth credentials first:"
  echo "  1. Go to https://console.cloud.google.com/apis/credentials"
  echo "  2. Create OAuth 2.0 Client ID (Web application)"
  echo "  3. Add redirect URI: http://localhost:3000/api/auth/callback/google"
  echo ""
  exit 0
fi

read -p "Enter your GOOGLE_CLIENT_ID: " GOOGLE_CLIENT_ID
read -p "Enter your GOOGLE_CLIENT_SECRET: " GOOGLE_CLIENT_SECRET

if [ -z "$GOOGLE_CLIENT_ID" ] || [ -z "$GOOGLE_CLIENT_SECRET" ]; then
  echo -e "${RED}Both GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are required${NC}"
  exit 1
fi

# Set project
echo -e "\n${BLUE}[1/5] Setting GCP project...${NC}"
gcloud config set project $PROJECT_ID

# Enable APIs
echo -e "\n${BLUE}[2/5] Enabling required APIs...${NC}"
gcloud services enable \
  cloudbuild.googleapis.com \
  run.googleapis.com \
  secretmanager.googleapis.com \
  docs.googleapis.com \
  drive.googleapis.com

# Generate NextAuth secret
NEXTAUTH_SECRET=$(openssl rand -base64 32)

# Create secrets
echo -e "\n${BLUE}[3/5] Creating secrets in Secret Manager...${NC}"

create_or_update_secret() {
  local name=$1
  local value=$2

  if gcloud secrets describe $name &>/dev/null; then
    echo "  Updating secret: $name"
    echo -n "$value" | gcloud secrets versions add $name --data-file=-
  else
    echo "  Creating secret: $name"
    echo -n "$value" | gcloud secrets create $name --data-file=-
  fi
}

create_or_update_secret "NEXTAUTH_SECRET" "$NEXTAUTH_SECRET"
create_or_update_secret "DATABASE_URL" "$DATABASE_URL"
create_or_update_secret "GOOGLE_CLIENT_ID" "$GOOGLE_CLIENT_ID"
create_or_update_secret "GOOGLE_CLIENT_SECRET" "$GOOGLE_CLIENT_SECRET"
create_or_update_secret "NEXTAUTH_URL" "https://placeholder.run.app"

# Grant permissions
echo -e "\n${BLUE}[4/5] Granting Cloud Run permissions to secrets...${NC}"
PROJECT_NUMBER=$(gcloud projects describe $PROJECT_ID --format='value(projectNumber)')
SERVICE_ACCOUNT="$PROJECT_NUMBER-compute@developer.gserviceaccount.com"

for SECRET in NEXTAUTH_SECRET GOOGLE_CLIENT_ID GOOGLE_CLIENT_SECRET DATABASE_URL NEXTAUTH_URL; do
  gcloud secrets add-iam-policy-binding $SECRET \
    --member="serviceAccount:$SERVICE_ACCOUNT" \
    --role="roles/secretmanager.secretAccessor" \
    --quiet 2>/dev/null || true
done

# Configure Docker
echo -e "\n${BLUE}[5/5] Configuring Docker for GCR...${NC}"
gcloud auth configure-docker --quiet

# Push schema to Neon
echo -e "\n${BLUE}[Bonus] Pushing Prisma schema to Neon...${NC}"
DATABASE_URL="$DATABASE_URL" npx prisma db push --accept-data-loss 2>/dev/null || echo "  Skipped (run manually if needed)"

# Done!
echo ""
echo -e "${GREEN}╔════════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║                    Setup Complete!                          ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${YELLOW}Saved Credentials:${NC}"
echo "NEXTAUTH_SECRET: $NEXTAUTH_SECRET"
echo ""
echo -e "${BLUE}Next Steps:${NC}"
echo ""
echo "1. Deploy the application:"
echo "   ./deploy.sh $PROJECT_ID"
echo ""
echo "2. After deployment, update NEXTAUTH_URL with your Cloud Run URL:"
echo "   CLOUD_RUN_URL=\$(gcloud run services describe docmaid --region $REGION --format='value(status.url)')"
echo "   echo -n \"\$CLOUD_RUN_URL\" | gcloud secrets versions add NEXTAUTH_URL --data-file=-"
echo ""
echo "3. Update OAuth redirect URIs in Google Cloud Console:"
echo "   https://console.cloud.google.com/apis/credentials?project=$PROJECT_ID"
echo "   Add: \$CLOUD_RUN_URL/api/auth/callback/google"
echo ""

# Save to local env file
cat > .env.production.local << EOF
# Production credentials - DO NOT COMMIT
# Generated on $(date)

DATABASE_URL=$DATABASE_URL
NEXTAUTH_SECRET=$NEXTAUTH_SECRET
GOOGLE_CLIENT_ID=$GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET=$GOOGLE_CLIENT_SECRET

# Update after deployment:
# NEXTAUTH_URL=https://your-cloud-run-url
EOF

echo -e "${YELLOW}Credentials also saved to .env.production.local (gitignored)${NC}"
echo ""
