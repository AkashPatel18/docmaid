# Neon Database Setup & Security Guide

Complete guide for setting up and securing your Neon PostgreSQL database for Docmaid.

## Table of Contents

- [Create Neon Project](#create-neon-project)
- [Get Connection String](#get-connection-string)
- [Security Configuration](#security-configuration)
- [Run Database Migrations](#run-database-migrations)
- [Connection Pooling](#connection-pooling)
- [Branch Management](#branch-management)
- [Monitoring & Logs](#monitoring--logs)
- [Troubleshooting](#troubleshooting)

---

## Create Neon Project

### Step 1: Sign Up / Login

1. Go to [neon.tech](https://neon.tech)
2. Click **"Sign Up"** or **"Sign In"**
3. You can use GitHub, Google, or email

### Step 2: Create New Project

1. Click **"New Project"** button
2. Configure your project:

| Setting | Recommended Value |
|---------|-------------------|
| Project name | `docmaid` |
| Postgres version | `16` (latest stable) |
| Region | `Asia Pacific (Singapore)` or closest to `asia-south1` |

3. Click **"Create Project"**

### Step 3: Note Your Credentials

After creation, you'll see:
- **Connection string** (save this!)
- **Host**: `ep-xxx-xxx-123456.ap-southeast-1.aws.neon.tech`
- **Database**: `neondb`
- **User**: `neondb_owner`
- **Password**: (auto-generated)

---

## Get Connection String

### From Dashboard

1. Go to your project dashboard
2. Click **"Connection Details"** in the sidebar
3. Select **"Connection string"** tab
4. Copy the string:

```
postgresql://neondb_owner:password@ep-xxx.ap-southeast-1.aws.neon.tech/neondb?sslmode=require
```

### Connection String Format

```
postgresql://[USER]:[PASSWORD]@[HOST]/[DATABASE]?sslmode=require
```

| Component | Description |
|-----------|-------------|
| `USER` | Database user (default: `neondb_owner`) |
| `PASSWORD` | Auto-generated password |
| `HOST` | Neon endpoint (e.g., `ep-cool-snow-123456.ap-southeast-1.aws.neon.tech`) |
| `DATABASE` | Database name (default: `neondb`) |
| `sslmode=require` | **Required** - enforces encrypted connections |

---

## Security Configuration

### 1. IP Allow List (Recommended for Production)

Restrict database access to specific IP addresses.

**For Cloud Run:**

1. Go to **Project Settings** → **IP Allow**
2. Click **"Add IP address"**

**Option A: Allow All (Simple but less secure)**
```
0.0.0.0/0
```
This allows connections from anywhere (Cloud Run IPs change).

**Option B: Use Neon's Branch Protection (Better)**
- Enable branch protection for `main` branch
- Require password authentication

**Option C: Private Networking (Enterprise)**
- Available on paid plans
- Use VPC peering with GCP

### 2. SSL/TLS Configuration

Neon **enforces SSL by default**. Always include `sslmode=require` in your connection string.

```
DATABASE_URL="postgresql://...?sslmode=require"
```

**SSL Modes:**
| Mode | Description |
|------|-------------|
| `require` | Encrypt connection (recommended) |
| `verify-ca` | Verify server certificate |
| `verify-full` | Verify server certificate + hostname |

### 3. Role-Based Access Control

Create separate roles for different access levels.

**Via Neon Console:**

1. Go to **Roles** in sidebar
2. Click **"New Role"**
3. Create roles:

| Role | Purpose | Permissions |
|------|---------|-------------|
| `docmaid_app` | Application access | SELECT, INSERT, UPDATE, DELETE |
| `docmaid_readonly` | Monitoring/analytics | SELECT only |
| `docmaid_admin` | Migrations/schema changes | ALL |

**Via SQL (in Neon SQL Editor):**

```sql
-- Create application role
CREATE ROLE docmaid_app WITH LOGIN PASSWORD 'secure_password';
GRANT CONNECT ON DATABASE neondb TO docmaid_app;
GRANT USAGE ON SCHEMA public TO docmaid_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO docmaid_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO docmaid_app;

-- For future tables
ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO docmaid_app;

-- Create read-only role
CREATE ROLE docmaid_readonly WITH LOGIN PASSWORD 'readonly_password';
GRANT CONNECT ON DATABASE neondb TO docmaid_readonly;
GRANT USAGE ON SCHEMA public TO docmaid_readonly;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO docmaid_readonly;
```

### 4. Password Security

**Best Practices:**
- Use strong, unique passwords (Neon auto-generates secure ones)
- Store passwords in GCP Secret Manager, never in code
- Rotate passwords periodically

**To Reset Password:**
1. Go to **Roles** in Neon dashboard
2. Click on the role
3. Click **"Reset password"**
4. Update the secret in GCP Secret Manager

### 5. Compute Size Limits

Limit resource usage to prevent unexpected costs.

1. Go to **Project Settings** → **Compute**
2. Set limits:

| Setting | Free Tier | Recommended |
|---------|-----------|-------------|
| Min compute size | 0.25 CU | 0.25 CU |
| Max compute size | 0.25 CU | 1 CU |
| Auto-suspend delay | 300s (5 min) | 300s |

### 6. Branch Protection

Protect your production database branch.

1. Go to **Branches** in sidebar
2. Click on `main` branch
3. Enable **"Protected branch"**

Protected branches:
- Cannot be deleted
- Require confirmation for schema changes
- Show warnings in dashboard

---

## Run Database Migrations

### Initial Setup

```bash
# Set your Neon connection string
export DATABASE_URL="postgresql://neondb_owner:xxx@ep-xxx.neon.tech/neondb?sslmode=require"

# Push Prisma schema to Neon
npx prisma db push

# Verify tables were created
npx prisma studio
```

### View Schema in Neon

1. Go to **Tables** in Neon dashboard
2. You should see:
   - `User`
   - `Account`
   - `Session`
   - `VerificationToken`
   - `Document`

### SQL Editor

Neon provides a built-in SQL editor:

1. Click **"SQL Editor"** in sidebar
2. Run queries directly:

```sql
-- Check tables
SELECT table_name FROM information_schema.tables
WHERE table_schema = 'public';

-- Check users count
SELECT COUNT(*) FROM "User";

-- Check recent documents
SELECT id, title, status, "createdAt"
FROM "Document"
ORDER BY "createdAt" DESC
LIMIT 10;
```

---

## Connection Pooling

Neon includes built-in connection pooling via PgBouncer.

### Enable Pooled Connections

1. Go to **Connection Details**
2. Toggle **"Pooled connection"**
3. Copy the pooled connection string

**Pooled URL format:**
```
postgresql://user:pass@ep-xxx-pooler.neon.tech/neondb?sslmode=require
```

Note the `-pooler` suffix in the hostname.

### When to Use Pooling

| Scenario | Connection Type |
|----------|-----------------|
| Serverless (Cloud Run) | **Pooled** (recommended) |
| Long-running server | Direct |
| Prisma with serverless | **Pooled** |
| Database migrations | Direct |

### Prisma Configuration for Pooling

Update your connection string for pooled connections:

```env
# For application (pooled)
DATABASE_URL="postgresql://user:pass@ep-xxx-pooler.neon.tech/neondb?sslmode=require&pgbouncer=true"

# For migrations (direct)
DIRECT_URL="postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require"
```

Update `prisma/schema.prisma`:

```prisma
datasource db {
  provider  = "postgresql"
  url       = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

---

## Branch Management

Neon allows database branching (like git for databases).

### Create Development Branch

1. Go to **Branches**
2. Click **"New Branch"**
3. Configure:
   - Name: `development`
   - Parent: `main`
   - Include data: Yes (for testing with real data)

### Use Branch for Testing

Each branch gets its own connection string:

```bash
# Main (production)
DATABASE_URL="postgresql://...@ep-xxx.neon.tech/neondb"

# Development branch
DATABASE_URL="postgresql://...@ep-xxx-development.neon.tech/neondb"
```

### Branch Workflow

```
main (production)
  │
  ├── development (testing)
  │     │
  │     └── feature-xyz (feature branch)
  │
  └── staging (pre-production)
```

---

## Monitoring & Logs

### Dashboard Metrics

View in Neon dashboard:
- **Compute hours used** (free tier: 191.9 hours/month)
- **Storage used** (free tier: 0.5 GB)
- **Active connections**
- **Data transfer**

### Query Insights

1. Go to **Monitoring** → **Query Insights**
2. View:
   - Slowest queries
   - Most frequent queries
   - Query execution time

### Activity Log

1. Go to **Activity** in sidebar
2. View all actions:
   - Branch operations
   - Role changes
   - Compute scaling

---

## Troubleshooting

### "Connection refused"

**Causes:**
- Compute endpoint is suspended (auto-suspend after 5 min idle)
- Wrong connection string

**Fix:**
- First connection after idle may take 1-2 seconds (cold start)
- Verify connection string has correct host

### "SSL connection required"

**Fix:**
Add `?sslmode=require` to connection string:
```
postgresql://...@ep-xxx.neon.tech/neondb?sslmode=require
```

### "Password authentication failed"

**Causes:**
- Wrong password
- Wrong user
- Password was reset

**Fix:**
1. Go to **Roles** in Neon dashboard
2. Click **"Reset password"** for your role
3. Update `DATABASE_URL` in GCP Secret Manager

### "Too many connections"

**Causes:**
- Serverless function creating many connections
- Not using connection pooling

**Fix:**
1. Use pooled connection string (with `-pooler` in hostname)
2. Add `?pgbouncer=true` to URL for Prisma

### "Compute time exceeded"

**Causes:**
- Free tier limit reached (191.9 hours/month)

**Fix:**
- Wait for monthly reset
- Upgrade to paid plan
- Optimize queries to reduce compute time

### Checking Connection

Test your connection:

```bash
# Install psql if needed
brew install postgresql

# Test connection
psql "postgresql://user:pass@ep-xxx.neon.tech/neondb?sslmode=require"

# Or use Prisma
DATABASE_URL="your-url" npx prisma db pull
```

---

## Security Checklist

Before going to production:

- [ ] SSL enabled (`sslmode=require` in connection string)
- [ ] Strong password (use Neon's auto-generated)
- [ ] Connection string stored in GCP Secret Manager
- [ ] Connection pooling enabled for Cloud Run
- [ ] Compute limits set to prevent cost overrun
- [ ] Branch protection enabled for `main`
- [ ] IP allowlist configured (if using static IPs)
- [ ] Monitoring alerts set up
- [ ] Backup/point-in-time recovery understood

---

## Quick Reference

### Connection Strings

```bash
# Direct connection (migrations)
postgresql://user:pass@ep-xxx.region.aws.neon.tech/neondb?sslmode=require

# Pooled connection (application)
postgresql://user:pass@ep-xxx-pooler.region.aws.neon.tech/neondb?sslmode=require&pgbouncer=true
```

### Useful Commands

```bash
# Push schema changes
DATABASE_URL="..." npx prisma db push

# Generate Prisma client
npx prisma generate

# Open database GUI
npx prisma studio

# Pull schema from database
DATABASE_URL="..." npx prisma db pull
```

### Free Tier Limits

| Resource | Limit |
|----------|-------|
| Compute hours | 191.9 hours/month |
| Storage | 0.5 GB |
| Projects | 1 |
| Branches | 10 |
| Databases | Unlimited |
| Roles | Unlimited |

---

## Next Steps

After setting up Neon:

1. Add `DATABASE_URL` to GCP Secret Manager
2. Run `npx prisma db push` to create tables
3. Continue with [DEPLOYMENT.md](./DEPLOYMENT.md)
