# Docmaid Architecture

Technical architecture documentation for developers.

## Table of Contents

- [Overview](#overview)
- [Tech Stack](#tech-stack)
- [System Architecture](#system-architecture)
- [Directory Structure](#directory-structure)
- [Data Flow](#data-flow)
- [Database Schema](#database-schema)
- [Authentication Flow](#authentication-flow)
- [API Endpoints](#api-endpoints)
- [Core Libraries](#core-libraries)
- [Security Considerations](#security-considerations)
- [Deployment Architecture](#deployment-architecture)

---

## Overview

Docmaid is a web application that converts Markdown documents to Google Docs with full support for Mermaid diagrams. It solves the problem of manually formatting documents in Google Docs by automating the conversion process while preserving formatting, tables, code blocks, and diagrams.

### Key Capabilities

- Markdown to Google Docs conversion with rich formatting
- Mermaid diagram rendering (flowcharts, sequence diagrams, etc.)
- Real-time preview with syntax highlighting
- Document history tracking
- Google OAuth integration with Drive access

---

## Tech Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| **Framework** | Next.js 14 (App Router) | React framework with server components |
| **Language** | TypeScript | Type-safe development |
| **Styling** | Tailwind CSS | Utility-first CSS framework |
| **Database** | PostgreSQL (Neon) | Serverless PostgreSQL for data persistence |
| **ORM** | Prisma | Type-safe database access |
| **Auth** | NextAuth.js | OAuth authentication with session management |
| **APIs** | Google Docs API, Drive API | Document creation and image storage |
| **Diagrams** | Mermaid + Playwright | Server-side diagram rendering |
| **Markdown** | unified + remark | AST-based markdown parsing |
| **Deployment** | Google Cloud Run | Serverless container hosting |

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              Client Browser                              │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                    Next.js React Application                     │    │
│  │  ┌──────────────┐  ┌──────────────┐  ┌───────────────────────┐  │    │
│  │  │ Landing Page │  │  Dashboard   │  │  MarkdownPreview      │  │    │
│  │  │  (page.tsx)  │  │  (page.tsx)  │  │  (react-markdown)     │  │    │
│  │  └──────────────┘  └──────────────┘  └───────────────────────┘  │    │
│  └─────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ HTTP/HTTPS
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                         Next.js Server (Cloud Run)                       │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                         API Routes                               │    │
│  │  ┌────────────────────┐      ┌─────────────────────────────┐    │    │
│  │  │ /api/auth/[...]    │      │ /api/convert                │    │    │
│  │  │ (NextAuth.js)      │      │ (POST: convert, GET: list)  │    │    │
│  │  └────────────────────┘      └─────────────────────────────┘    │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                       Core Libraries                             │    │
│  │  ┌──────────┐ ┌──────────┐ ┌───────────┐ ┌──────────────────┐   │    │
│  │  │ auth.ts  │ │mermaid.ts│ │storage.ts │ │ google-docs.ts   │   │    │
│  │  │(NextAuth)│ │(Diagrams)│ │ (Drive)   │ │ (Doc creation)   │   │    │
│  │  └──────────┘ └──────────┘ └───────────┘ └──────────────────┘   │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │                    Playwright (Headless Chromium)                │    │
│  │                    - Mermaid diagram rendering                   │    │
│  └─────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────┘
           │                    │                         │
           │                    │                         │
           ▼                    ▼                         ▼
┌──────────────────┐  ┌─────────────────┐      ┌──────────────────────┐
│  Neon PostgreSQL │  │  Google OAuth   │      │    Google APIs       │
│                  │  │                 │      │  ┌────────────────┐  │
│  - Users         │  │  - Auth tokens  │      │  │  Docs API      │  │
│  - Accounts      │  │  - Refresh      │      │  │  (create docs) │  │
│  - Sessions      │  │                 │      │  ├────────────────┤  │
│  - Documents     │  │                 │      │  │  Drive API     │  │
│                  │  │                 │      │  │  (store images)│  │
└──────────────────┘  └─────────────────┘      └──────────────────────┘
```

---

## Directory Structure

```
docmaid/
├── prisma/
│   └── schema.prisma         # Database schema definition
├── src/
│   ├── app/                   # Next.js App Router
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   └── [...nextauth]/
│   │   │   │       └── route.ts    # NextAuth API routes
│   │   │   └── convert/
│   │   │       └── route.ts        # Document conversion API
│   │   ├── dashboard/
│   │   │   └── page.tsx            # Main editor/dashboard
│   │   ├── globals.css             # Global styles
│   │   ├── layout.tsx              # Root layout with providers
│   │   └── page.tsx                # Landing page
│   ├── components/
│   │   ├── MarkdownPreview.tsx     # Live preview component
│   │   └── Providers.tsx           # NextAuth session provider
│   ├── lib/
│   │   ├── auth.ts                 # NextAuth configuration
│   │   ├── google-docs.ts          # Google Docs API integration
│   │   ├── mermaid.ts              # Mermaid diagram rendering
│   │   ├── prisma.ts               # Prisma client singleton
│   │   └── storage.ts              # Google Drive image upload
│   └── types/
│       └── next-auth.d.ts          # NextAuth type extensions
├── docs/
│   ├── ARCHITECTURE.md             # This file
│   ├── DEPLOYMENT.md               # Deployment guide
│   └── FEATURES.md                 # Feature documentation
├── scripts/
│   └── setup-gcp.sh                # GCP setup automation
├── docker-compose.yml              # Local PostgreSQL
├── Dockerfile                      # Production container
├── cloudbuild.yaml                 # CI/CD configuration
└── deploy.sh                       # Deployment script
```

---

## Data Flow

### Document Conversion Flow

```
┌──────────────────────────────────────────────────────────────────────┐
│                    Document Conversion Pipeline                       │
└──────────────────────────────────────────────────────────────────────┘

1. User Input                    2. Extract Mermaid              3. Render Diagrams
┌─────────────────┐             ┌─────────────────┐             ┌─────────────────┐
│   Markdown +    │             │ extractMermaid  │             │ renderMermaid   │
│   Mermaid code  │────────────▶│    Blocks()     │────────────▶│    ToPng()      │
│                 │             │                 │             │  (Playwright)   │
└─────────────────┘             └─────────────────┘             └─────────────────┘
                                        │                               │
                                        │ cleanMarkdown                 │ PNG buffers
                                        │ (placeholders)                │
                                        ▼                               ▼
                                ┌─────────────────┐             ┌─────────────────┐
                                │ {{MERMAID_      │             │ uploadImageTo   │
                                │   DIAGRAM_0}}   │             │    Drive()      │
                                └─────────────────┘             └─────────────────┘
                                                                        │
                                                                        │ Image URLs
                                                                        ▼
4. Parse Markdown               5. Generate Requests            6. Create Document
┌─────────────────┐             ┌─────────────────┐             ┌─────────────────┐
│    unified()    │             │ convertMarkdown │             │ docs.documents  │
│  remarkParse()  │────────────▶│  ToDocsRequests │────────────▶│   .create()     │
│  remarkGfm()    │             │       ()        │             │ .batchUpdate()  │
└─────────────────┘             └─────────────────┘             └─────────────────┘
        │                               │                               │
        │ AST (mdast)                   │ Google Docs API               │
        │                               │ Request objects               │
        ▼                               ▼                               ▼
┌─────────────────┐             ┌─────────────────┐             ┌─────────────────┐
│ Root { children:│             │ insertText,     │             │ Google Doc URL  │
│  heading,       │             │ updateTextStyle,│             │ returned to     │
│  paragraph, ... │             │ insertInline    │             │ user            │
│ }               │             │ Image, ...      │             │                 │
└─────────────────┘             └─────────────────┘             └─────────────────┘
```

### Request Lifecycle

```
Browser                    Server                      External Services
   │                          │                              │
   │  POST /api/convert       │                              │
   │  {title, markdown}       │                              │
   │─────────────────────────▶│                              │
   │                          │                              │
   │                          │  1. Validate session         │
   │                          │  2. Create Document record   │
   │                          │─────────────────────────────▶│ Neon DB
   │                          │                              │
   │                          │  3. Extract mermaid blocks   │
   │                          │  4. Render to PNG (Chromium) │
   │                          │                              │
   │                          │  5. Upload images            │
   │                          │─────────────────────────────▶│ Google Drive
   │                          │                              │
   │                          │  6. Parse markdown to AST    │
   │                          │  7. Convert to Docs requests │
   │                          │                              │
   │                          │  8. Create Google Doc        │
   │                          │─────────────────────────────▶│ Google Docs API
   │                          │                              │
   │                          │  9. Update Document status   │
   │                          │─────────────────────────────▶│ Neon DB
   │                          │                              │
   │  {success, googleDocUrl} │                              │
   │◀─────────────────────────│                              │
   │                          │                              │
```

---

## Database Schema

### Entity Relationship Diagram

```
┌──────────────────────┐       ┌──────────────────────┐
│        User          │       │       Account        │
├──────────────────────┤       ├──────────────────────┤
│ id          (PK)     │◀──────│ userId       (FK)    │
│ name                 │       │ provider             │
│ email       (unique) │       │ access_token         │
│ emailVerified        │       │ refresh_token        │
│ image                │       │ expires_at           │
│ createdAt            │       │ token_type           │
│ updatedAt            │       │ scope                │
└──────────────────────┘       └──────────────────────┘
          │
          │ 1:N
          ▼
┌──────────────────────┐       ┌──────────────────────┐
│      Document        │       │       Session        │
├──────────────────────┤       ├──────────────────────┤
│ id          (PK)     │       │ id           (PK)    │
│ userId      (FK)     │       │ userId       (FK)    │
│ title                │       │ sessionToken         │
│ markdownContent      │       │ expires              │
│ googleDocId          │       └──────────────────────┘
│ googleDocUrl         │                 ▲
│ status               │                 │
│ createdAt            │       ┌─────────┴────────────┐
│ updatedAt            │       │        User          │
└──────────────────────┘       └──────────────────────┘
```

### Document Status States

```
┌─────────┐      ┌────────────┐      ┌───────────┐
│  draft  │─────▶│ converting │─────▶│ completed │
└─────────┘      └────────────┘      └───────────┘
                       │
                       │ (on error)
                       ▼
                 ┌──────────┐
                 │  failed  │
                 └──────────┘
```

---

## Authentication Flow

### OAuth 2.0 with Google

```
┌────────────────────────────────────────────────────────────────────────┐
│                      Google OAuth Flow                                  │
└────────────────────────────────────────────────────────────────────────┘

1. User clicks "Sign in"
   Browser ─────────────────────▶ /api/auth/signin

2. Redirect to Google
   Browser ◀───────────────────── 302 Redirect to accounts.google.com
                                  ?scope=openid email profile
                                         https://...googleapis.com/auth/documents
                                         https://...googleapis.com/auth/drive.file
                                  &access_type=offline
                                  &prompt=consent

3. User authorizes app
   Browser ─────────────────────▶ Google OAuth

4. Google redirects with code
   Browser ◀───────────────────── 302 /api/auth/callback/google?code=xxx

5. NextAuth exchanges code for tokens
   Server ─────────────────────▶ Google Token Endpoint
   Server ◀───────────────────── {access_token, refresh_token, id_token}

6. Store in database
   Server ─────────────────────▶ Neon DB (Account table)

7. Create session
   Server ─────────────────────▶ Neon DB (Session table)
   Browser ◀───────────────────── Set-Cookie: next-auth.session-token

8. Redirect to dashboard
   Browser ◀───────────────────── 302 /dashboard
```

### Required OAuth Scopes

| Scope | Purpose |
|-------|---------|
| `openid` | OpenID Connect authentication |
| `email` | Access user's email address |
| `profile` | Access user's name and picture |
| `https://www.googleapis.com/auth/documents` | Create and edit Google Docs |
| `https://www.googleapis.com/auth/drive.file` | Upload images to Google Drive |

---

## API Endpoints

### POST /api/convert

Converts markdown to Google Doc.

**Request:**
```typescript
{
  title: string      // Document title
  markdown: string   // Markdown content (may include mermaid blocks)
}
```

**Response (Success):**
```typescript
{
  success: true
  documentId: string     // Internal document ID
  googleDocUrl: string   // URL to the created Google Doc
}
```

**Response (Error):**
```typescript
{
  error: string   // Error message
}
```

**Status Codes:**
- `200` - Success
- `400` - Missing title or markdown
- `401` - Not authenticated or Google account not linked
- `500` - Conversion failed

---

### GET /api/convert

Retrieves user's document history.

**Response:**
```typescript
{
  documents: Array<{
    id: string
    title: string
    markdownContent: string
    googleDocId: string | null
    googleDocUrl: string | null
    status: 'draft' | 'converting' | 'completed' | 'failed'
    createdAt: string
    updatedAt: string
  }>
}
```

---

### GET/POST /api/auth/[...nextauth]

NextAuth.js authentication endpoints. See [NextAuth.js documentation](https://next-auth.js.org/getting-started/rest-api).

---

## Core Libraries

### `src/lib/auth.ts`

NextAuth.js configuration with Google OAuth provider.

```typescript
// Key configuration
{
  adapter: PrismaAdapter(prisma),
  providers: [GoogleProvider({...})],
  session: { strategy: 'database' },
  callbacks: {
    session: async ({ session, user }) => {
      session.user.id = user.id  // Attach user ID to session
      return session
    }
  }
}
```

---

### `src/lib/mermaid.ts`

Server-side Mermaid diagram rendering using Playwright.

**Functions:**

| Function | Purpose |
|----------|---------|
| `validateMermaidCode(code)` | Security check for XSS patterns |
| `getBrowser()` | Singleton Chromium browser instance |
| `renderMermaidToPng(code)` | Renders mermaid code to PNG buffer |
| `extractMermaidBlocks(markdown)` | Extracts mermaid blocks, returns placeholders |
| `closeBrowser()` | Cleanup browser instance |

**Security Features:**
- Validates code for script injection patterns
- Uses JavaScript context (not HTML) for code passing
- Configurable sandbox mode for containers

---

### `src/lib/google-docs.ts`

Converts markdown AST to Google Docs API requests.

**Functions:**

| Function | Purpose |
|----------|---------|
| `createGoogleDoc(userId, title, content, images)` | Main entry point |
| `convertMarkdownToDocsRequests(markdown, images)` | Parses and converts |
| `processHeading/Paragraph/List/...` | Individual node processors |
| `insertText/insertTextRun` | Low-level text insertion |

**Supported Markdown Elements:**

| Element | Google Docs Equivalent |
|---------|------------------------|
| Headings (h1-h6) | Named styles (HEADING_1, etc.) |
| Bold/Italic | Text style formatting |
| Links | Hyperlinks with blue underline |
| Inline code | Roboto Mono with gray background |
| Code blocks | Monospace with dark theme |
| Lists (ordered/unordered) | Bullet presets |
| Blockquotes | Indented with blue styling |
| Tables | Monospace formatted text |
| Mermaid diagrams | Inline images |

---

### `src/lib/storage.ts`

Handles image storage using Google Drive.

**Why Google Drive (not GCS)?**
- Uses user's existing Drive quota (free)
- No additional service setup required
- Images accessible to Google Docs via URL
- Organized in `docmaid-images` folder

**Functions:**

| Function | Purpose |
|----------|---------|
| `uploadImageToDrive(token, refresh, buffer, name)` | Uploads PNG to Drive |
| `getOrCreateFolder(drive, name)` | Ensures folder exists |

---

### `src/lib/prisma.ts`

Prisma client singleton for database access.

```typescript
// Prevents multiple instances in development
const globalForPrisma = globalThis as { prisma?: PrismaClient }
export const prisma = globalForPrisma.prisma ?? new PrismaClient()
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

---

## Security Considerations

### Authentication & Authorization

- **Database sessions**: Tokens stored server-side, not in cookies
- **OAuth tokens encrypted**: Stored in database with Prisma
- **Session validation**: Every API request validates session

### XSS Prevention

- **Mermaid validation**: Rejects `<script>`, `javascript:`, event handlers
- **JavaScript escaping**: Mermaid code escaped for JS context, not HTML
- **React rendering**: JSX automatically escapes output

### Chromium Sandbox

```typescript
// Only disabled in trusted container environments
const disableSandbox = process.env.CHROMIUM_DISABLE_SANDBOX === 'true'
```

### Secrets Management

- All secrets stored in GCP Secret Manager
- Never committed to repository
- Accessed via environment variables at runtime

---

## Deployment Architecture

### Cloud Run Configuration

```
┌─────────────────────────────────────────────────────────────────┐
│                     Google Cloud Run                             │
│  ┌───────────────────────────────────────────────────────────┐  │
│  │                    Service: docmaid                        │  │
│  │                                                            │  │
│  │  Memory: 2 GiB          CPU: 2                            │  │
│  │  Min instances: 0       Max instances: 5                  │  │
│  │                                                            │  │
│  │  Container:                                                │  │
│  │  ┌──────────────────────────────────────────────────────┐ │  │
│  │  │  Node.js 18 + Next.js + Chromium                     │ │  │
│  │  │                                                       │ │  │
│  │  │  ENV:                                                 │ │  │
│  │  │  - NODE_ENV=production                                │ │  │
│  │  │  - CHROMIUM_DISABLE_SANDBOX=true                      │ │  │
│  │  │                                                       │ │  │
│  │  │  SECRETS (from Secret Manager):                       │ │  │
│  │  │  - NEXTAUTH_SECRET                                    │ │  │
│  │  │  - NEXTAUTH_URL                                       │ │  │
│  │  │  - GOOGLE_CLIENT_ID                                   │ │  │
│  │  │  - GOOGLE_CLIENT_SECRET                               │ │  │
│  │  │  - DATABASE_URL                                       │ │  │
│  │  └──────────────────────────────────────────────────────┘ │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌───────────────┐    ┌───────────────┐    ┌───────────────┐
│ Neon Database │    │ Secret Manager│    │  Google APIs  │
│ (PostgreSQL)  │    │               │    │ (Docs, Drive) │
└───────────────┘    └───────────────┘    └───────────────┘
```

### CI/CD Pipeline

```
┌─────────┐     ┌─────────────┐     ┌──────────────┐     ┌───────────┐
│  Push   │────▶│ Cloud Build │────▶│  Container   │────▶│ Cloud Run │
│  main   │     │             │     │  Registry    │     │  Deploy   │
└─────────┘     └─────────────┘     └──────────────┘     └───────────┘
                     │
                     │ cloudbuild.yaml
                     │
                     ▼
              ┌─────────────────┐
              │ 1. docker build │
              │ 2. docker push  │
              │ 3. gcloud run   │
              │    deploy       │
              └─────────────────┘
```

---

## Performance Considerations

### Chromium Browser Instance

- **Singleton pattern**: Browser reused across requests
- **Page isolation**: Each render gets a new page
- **Timeout**: 10 second limit for diagram rendering

### Database Connections

- **Prisma connection pool**: Managed automatically
- **Neon serverless**: Connections scale with demand

### Cold Starts

- **Min instances: 0**: Cost-effective but has cold start latency
- **Chromium startup**: ~2-3 seconds on cold start
- **Mitigation**: Increase `min-instances` for production traffic

---

## Local Development

```bash
# 1. Start PostgreSQL
docker-compose up -d

# 2. Configure environment
cp .env.example .env
# Edit .env with your values

# 3. Initialize database
npx prisma db push

# 4. Start development server
npm run dev
```

See [DEPLOYMENT.md](./DEPLOYMENT.md) for production deployment instructions.
