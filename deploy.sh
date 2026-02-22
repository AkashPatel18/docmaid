#!/bin/bash
#
# Docmaid Deployment Script
# Usage: ./deploy.sh [PROJECT_ID]
#

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Configuration
PROJECT_ID=${1:-${GCP_PROJECT_ID:-$(gcloud config get-value project 2>/dev/null)}}
REGION="asia-south1"
SERVICE_NAME="docmaid"
IMAGE="gcr.io/$PROJECT_ID/$SERVICE_NAME"

if [ -z "$PROJECT_ID" ]; then
  echo -e "${RED}Error: No project ID specified${NC}"
  echo "Usage: ./deploy.sh PROJECT_ID"
  echo "Or set GCP_PROJECT_ID environment variable"
  exit 1
fi

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Docmaid Deployment${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "Project:  ${YELLOW}$PROJECT_ID${NC}"
echo -e "Region:   ${YELLOW}$REGION${NC}"
echo -e "Service:  ${YELLOW}$SERVICE_NAME${NC}"
echo ""

# Confirm
read -p "Continue with deployment? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
  echo "Deployment cancelled."
  exit 0
fi

# Step 1: Configure Docker
echo -e "\n${YELLOW}[1/4] Configuring Docker for GCR...${NC}"
gcloud auth configure-docker --quiet

# Step 2: Build Docker image
echo -e "\n${YELLOW}[2/4] Building Docker image...${NC}"
docker build -t $IMAGE:latest -t $IMAGE:$(git rev-parse --short HEAD 2>/dev/null || echo "local") .

# Step 3: Push to GCR
echo -e "\n${YELLOW}[3/4] Pushing to Container Registry...${NC}"
docker push $IMAGE:latest

# Step 4: Deploy to Cloud Run
echo -e "\n${YELLOW}[4/4] Deploying to Cloud Run...${NC}"
gcloud run deploy $SERVICE_NAME \
  --image $IMAGE:latest \
  --region $REGION \
  --platform managed \
  --allow-unauthenticated \
  --memory 2Gi \
  --cpu 2 \
  --min-instances 0 \
  --max-instances 5 \
  --set-env-vars "NODE_ENV=production,CHROMIUM_DISABLE_SANDBOX=true" \
  --set-secrets "NEXTAUTH_SECRET=NEXTAUTH_SECRET:latest,GOOGLE_CLIENT_ID=GOOGLE_CLIENT_ID:latest,GOOGLE_CLIENT_SECRET=GOOGLE_CLIENT_SECRET:latest,DATABASE_URL=DATABASE_URL:latest,NEXTAUTH_URL=NEXTAUTH_URL:latest" \
  --add-cloudsql-instances "$PROJECT_ID:$REGION:docmaid-db" \
  --quiet

# Get URL
SERVICE_URL=$(gcloud run services describe $SERVICE_NAME --region $REGION --format='value(status.url)')

echo ""
echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  Deployment Complete!${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""
echo -e "Your app is live at: ${YELLOW}$SERVICE_URL${NC}"
echo ""
echo "Next steps:"
echo "1. Verify the app is working"
echo "2. Check logs: gcloud run services logs read $SERVICE_NAME --region $REGION"
echo ""
