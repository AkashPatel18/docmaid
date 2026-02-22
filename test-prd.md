# Product Requirements Document: Docmaid

> **Status**: Draft
> **Author**: Akash Patel
> **Last Updated**: February 2026

---

## Executive Summary

Docmaid is a **SaaS platform** that converts Markdown files with Mermaid diagrams into beautifully formatted Google Docs. It solves the pain point of engineers who write PRDs in Markdown but need to share them with non-technical stakeholders via Google Docs.

---

## Problem Statement

### Current Workflow (Pain Points)

1. Engineers write PRDs as `.md` files in their repos
2. Copy markdown to an online viewer
3. Manually copy/paste into Google Docs
4. Mermaid diagrams **don't transfer** — requires manual screenshots
5. Formatting is lost, requires manual fixes

### Target Users

| User Type | Need | Pain Level |
|-----------|------|------------|
| Software Engineers | Write docs in Markdown | High |
| Product Managers | Share docs with stakeholders | Medium |
| Tech Leads | Review PRDs efficiently | Medium |
| Engineering Managers | Approve technical specs | Low |

---

## Solution Overview

### Core Features

- **Markdown Editor** with live preview
- **Mermaid Rendering** — auto-converts diagrams to images
- **One-Click Export** to Google Docs
- **Document History** — track all exports

### User Flow

```mermaid
flowchart TD
    A[User visits Docmaid] --> B{Logged in?}
    B -->|No| C[Google Sign In]
    B -->|Yes| D[Dashboard]
    C --> D
    D --> E[Paste Markdown]
    E --> F[Live Preview]
    F --> G{Has Mermaid?}
    G -->|Yes| H[Render Diagrams]
    G -->|No| I[Skip]
    H --> I
    I --> J[Click Export]
    J --> K[Create Google Doc]
    K --> L[Open in New Tab]
    L --> M[Share with Team]
```

---

## Technical Architecture

### System Components

```mermaid
graph LR
    subgraph Frontend
        A[Next.js App]
        B[React Components]
        C[Tailwind CSS]
    end

    subgraph Backend
        D[API Routes]
        E[NextAuth]
        F[Prisma ORM]
    end

    subgraph External
        G[(Neon PostgreSQL)]
        H[Google OAuth]
        I[Google Docs API]
        J[GCP Storage]
    end

    A --> D
    D --> E
    D --> F
    F --> G
    E --> H
    D --> I
    D --> J
```

### Tech Stack

| Layer | Technology | Why |
|-------|------------|-----|
| Frontend | Next.js 14 | Server components, App Router |
| Styling | Tailwind CSS | Rapid UI development |
| Auth | NextAuth.js | Easy Google OAuth |
| Database | PostgreSQL (Neon) | Free tier, serverless |
| ORM | Prisma | Type-safe queries |
| Diagrams | Mermaid + Playwright | Server-side rendering |
| Export | Google Docs API | Native integration |

### Database Schema

```sql
-- Users table (managed by NextAuth)
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE,
  name TEXT,
  image TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Documents table
CREATE TABLE documents (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id),
  title TEXT NOT NULL,
  markdown_content TEXT,
  google_doc_id TEXT,
  google_doc_url TEXT,
  status TEXT DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT NOW()
);
```

---

## API Endpoints

### Authentication

```http
GET /api/auth/signin
GET /api/auth/signout
GET /api/auth/session
```

### Documents

```http
POST /api/convert
Content-Type: application/json

{
  "title": "My PRD",
  "markdown": "# Hello World"
}

Response:
{
  "success": true,
  "documentId": "abc123",
  "googleDocUrl": "https://docs.google.com/..."
}
```

```http
GET /api/convert

Response:
{
  "documents": [
    {
      "id": "abc123",
      "title": "My PRD",
      "status": "completed",
      "googleDocUrl": "...",
      "createdAt": "2026-02-22T..."
    }
  ]
}
```

---

## Markdown Features Supported

### Text Formatting

- **Bold text** using `**double asterisks**`
- *Italic text* using `*single asterisks*`
- ~~Strikethrough~~ using `~~double tildes~~`
- `Inline code` using backticks
- [Links](https://example.com) using `[text](url)`

### Lists

**Unordered List:**
- Item one
- Item two
  - Nested item
  - Another nested
- Item three

**Ordered List:**
1. First step
2. Second step
3. Third step
   1. Sub-step A
   2. Sub-step B

**Task List:**
- [x] Completed task
- [ ] Pending task
- [ ] Another pending task

### Code Blocks

**JavaScript:**
```javascript
async function convertMarkdown(content) {
  const response = await fetch('/api/convert', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ markdown: content })
  });
  return response.json();
}
```

**Python:**
```python
def process_document(markdown: str) -> dict:
    """Convert markdown to Google Docs format."""
    diagrams = extract_mermaid_blocks(markdown)
    images = [render_to_png(d) for d in diagrams]
    return create_google_doc(markdown, images)
```

**Shell:**
```bash
# Clone and run
git clone https://github.com/user/docmaid.git
cd docmaid
npm install
npm run dev
```

### Blockquotes

> This is a blockquote. It can contain **formatted text** and even `code`.
>
> Multiple paragraphs are supported.
>
> — Someone Famous

### Tables

| Feature | Status | Priority | Notes |
|---------|--------|----------|-------|
| Google OAuth | Done | P0 | Using NextAuth |
| Markdown Preview | Done | P0 | React-Markdown |
| Mermaid Rendering | Done | P0 | Playwright |
| Google Docs Export | Done | P0 | Docs API |
| PDF Export | Planned | P2 | Future release |
| Team Sharing | Planned | P1 | Q2 2026 |

### Horizontal Rules

Use `---` to create a horizontal rule:

---

### Images

![Placeholder](https://via.placeholder.com/600x200?text=Docmaid+Banner)

---

## Mermaid Diagram Examples

### Sequence Diagram

```mermaid
sequenceDiagram
    participant U as User
    participant D as Docmaid
    participant G as Google API

    U->>D: Paste Markdown
    D->>D: Parse & Render Mermaid
    U->>D: Click Export
    D->>G: Create Document
    G-->>D: Return Doc URL
    D-->>U: Open Google Doc
```

### Entity Relationship Diagram

```mermaid
erDiagram
    USER ||--o{ DOCUMENT : creates
    USER {
        string id PK
        string email
        string name
        datetime created_at
    }
    DOCUMENT {
        string id PK
        string user_id FK
        string title
        text content
        string status
        datetime created_at
    }
    DOCUMENT ||--o{ EXPORT : generates
    EXPORT {
        string id PK
        string doc_id FK
        string google_doc_url
        datetime exported_at
    }
```

### Pie Chart

```mermaid
pie title Time Spent on PRD Workflow
    "Writing Markdown" : 30
    "Manual Formatting" : 40
    "Screenshot Diagrams" : 20
    "Sharing" : 10
```

### Gantt Chart

```mermaid
gantt
    title Docmaid Development Timeline
    dateFormat  YYYY-MM-DD
    section MVP
    Setup Project           :done, 2026-01-01, 7d
    Auth Implementation     :done, 2026-01-08, 5d
    Markdown Preview        :done, 2026-01-13, 7d
    Mermaid Rendering       :done, 2026-01-20, 10d
    Google Docs Export      :active, 2026-01-30, 14d
    section Launch
    Beta Testing            :2026-02-13, 14d
    Public Launch           :2026-02-27, 7d
```

---

## Success Metrics

### Key Performance Indicators

| Metric | Target | Measurement |
|--------|--------|-------------|
| Monthly Active Users | 1,000 | Google Analytics |
| Documents Exported | 5,000/month | Database count |
| Conversion Rate | 10% | Signups / Visitors |
| User Retention | 40% | 30-day return rate |
| Export Success Rate | 99% | API monitoring |

### Formula

The **North Star Metric** is:

$$
NSM = \frac{Documents\ Exported}{Active\ Users} \times Retention\ Rate
$$

---

## Roadmap

### Phase 1: MVP (Current)
- [x] Google OAuth login
- [x] Markdown editor with preview
- [x] Mermaid diagram rendering
- [x] Export to Google Docs
- [x] Document history

### Phase 2: Growth
- [ ] Team workspaces
- [ ] Custom branding
- [ ] Export to PDF/Notion/Confluence
- [ ] API access for CI/CD

### Phase 3: Enterprise
- [ ] SSO (SAML/OIDC)
- [ ] Audit logs
- [ ] Admin dashboard
- [ ] Priority support

---

## Appendix

### Glossary

| Term | Definition |
|------|------------|
| PRD | Product Requirements Document |
| Mermaid | Text-based diagramming language |
| OAuth | Open Authorization protocol |
| SaaS | Software as a Service |

### References

1. [Mermaid Documentation](https://mermaid.js.org/)
2. [Google Docs API](https://developers.google.com/docs/api)
3. [NextAuth.js](https://next-auth.js.org/)
4. [Tailwind CSS](https://tailwindcss.com/)

---

*This document was created using **Docmaid** — the fastest way to convert Markdown PRDs to Google Docs.*
