#!/bin/bash

# GCP Setup Script for Docmaid
# Run this after setting your GCP_PROJECT_ID

set -e

PROJECT_ID=${GCP_PROJECT_ID:-"your-project-id"}
REGION="asia-south1"

echo "Setting up GCP project: $PROJECT_ID"

# Enable required APIs
echo "Enabling APIs..."
gcloud services enable \
  cloudbuild.googleapis.com \
  run.googleapis.com \
  sqladmin.googleapis.com \
  storage.googleapis.com \
  secretmanager.googleapis.com \
  --project=$PROJECT_ID

# Create Cloud Storage bucket for Mermaid images
echo "Creating storage bucket..."
gsutil mb -l $REGION gs://docmaid-assets-$PROJECT_ID || true
gsutil iam ch allUsers:objectViewer gs://docmaid-assets-$PROJECT_ID

# Create Cloud SQL instance (PostgreSQL)
echo "Creating Cloud SQL instance..."
gcloud sql instances create docmaid-db \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=$REGION \
  --project=$PROJECT_ID \
  --root-password=changeme123 || true

# Create database
gcloud sql databases create docmaid \
  --instance=docmaid-db \
  --project=$PROJECT_ID || true

# Create user
gcloud sql users create docmaid \
  --instance=docmaid-db \
  --password=docmaid123 \
  --project=$PROJECT_ID || true

echo ""
echo "==================================="
echo "GCP Setup Complete!"
echo "==================================="
echo ""
echo "Next steps:"
echo "1. Set up Google OAuth credentials in GCP Console"
echo "2. Copy .env.example to .env and fill in values"
echo "3. Run: npm install"
echo "4. Run: docker-compose up -d (for local PostgreSQL)"
echo "5. Run: npm run db:push"
echo "6. Run: npm run dev"
echo ""
echo "Cloud SQL Connection String:"
echo "postgresql://docmaid:docmaid123@/docmaid?host=/cloudsql/$PROJECT_ID:$REGION:docmaid-db"
