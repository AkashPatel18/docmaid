# Docmaid Features

Comprehensive documentation of Docmaid's features and capabilities for developers.

## Table of Contents

- [Overview](#overview)
- [Core Features](#core-features)
  - [Markdown to Google Docs Conversion](#markdown-to-google-docs-conversion)
  - [Mermaid Diagram Support](#mermaid-diagram-support)
  - [Live Preview](#live-preview)
  - [Document History](#document-history)
- [Supported Markdown Elements](#supported-markdown-elements)
- [Mermaid Diagram Types](#mermaid-diagram-types)
- [User Interface](#user-interface)
- [API Reference](#api-reference)
- [Extending Features](#extending-features)

---

## Overview

Docmaid transforms Markdown documents into professionally formatted Google Docs with one click. It bridges the gap between developer-friendly Markdown and business-standard Google Docs, preserving all formatting including tables, code blocks, and Mermaid diagrams.

### Problem Statement

| Pain Point | How Docmaid Solves It |
|------------|----------------------|
| Tables break when pasting to Google Docs | Automatic table formatting with headers |
| Diagrams require screenshots | Server-side Mermaid rendering to images |
| Hours of manual reformatting | One-click conversion with style preservation |
| Code blocks lose formatting | Monospace font with syntax-aware styling |

---

## Core Features

### Markdown to Google Docs Conversion

The conversion engine parses Markdown into an Abstract Syntax Tree (AST) using `unified` and `remark`, then translates each node into Google Docs API requests.

#### How It Works

```
Markdown Text
     │
     ▼
┌─────────────────┐
│  remark-parse   │  Parse markdown to AST
└─────────────────┘
     │
     ▼
┌─────────────────┐
│   remark-gfm    │  Add GFM extensions (tables, etc.)
└─────────────────┘
     │
     ▼
┌─────────────────┐
│  AST Traversal  │  Walk through each node
└─────────────────┘
     │
     ▼
┌─────────────────┐
│ Request Builder │  Generate Docs API requests
└─────────────────┘
     │
     ▼
┌─────────────────┐
│  batchUpdate()  │  Apply all requests atomically
└─────────────────┘
     │
     ▼
   Google Doc
```

#### Code Location

- **Entry Point**: `src/lib/google-docs.ts:createGoogleDoc()`
- **AST Parsing**: `src/lib/google-docs.ts:convertMarkdownToDocsRequests()`
- **Node Processors**: `processHeading()`, `processParagraph()`, `processList()`, etc.

#### Example Transformation

**Input Markdown:**
```markdown
# Project Overview

This is a **bold** and *italic* example.

- First item
- Second item

| Name | Role |
|------|------|
| Alice | Developer |
| Bob | Designer |
```

**Generated API Requests:**
```javascript
[
  { insertText: { location: { index: 1 }, text: "Project Overview\n" } },
  { updateParagraphStyle: { range: {...}, paragraphStyle: { namedStyleType: "HEADING_1" } } },
  { insertText: { location: { index: 18 }, text: "This is a bold and italic example.\n\n" } },
  { updateTextStyle: { range: { startIndex: 28, endIndex: 32 }, textStyle: { bold: true } } },
  { updateTextStyle: { range: { startIndex: 37, endIndex: 43 }, textStyle: { italic: true } } },
  // ... list items and table
]
```

---

### Mermaid Diagram Support

Docmaid renders Mermaid diagrams server-side using Playwright and Chromium, then embeds them as images in the Google Doc.

#### Rendering Pipeline

```
┌─────────────────────────────────────────────────────────────────┐
│                 Mermaid Rendering Pipeline                       │
└─────────────────────────────────────────────────────────────────┘

Step 1: Extract                Step 2: Validate
┌─────────────────┐           ┌─────────────────┐
│  ```mermaid     │           │ validateMermaid │
│  graph TD       │──────────▶│    Code()       │
│  A --> B        │           │ (XSS check)     │
│  ```            │           └─────────────────┘
└─────────────────┘                   │
                                      ▼
Step 3: Render                 Step 4: Screenshot
┌─────────────────┐           ┌─────────────────┐
│  Playwright     │           │  container.     │
│  Chromium       │──────────▶│  screenshot()   │
│  + Mermaid.js   │           │  (PNG buffer)   │
└─────────────────┘           └─────────────────┘
                                      │
                                      ▼
Step 5: Upload                 Step 6: Embed
┌─────────────────┐           ┌─────────────────┐
│  Google Drive   │           │ insertInline    │
│  (user's drive) │──────────▶│    Image()      │
└─────────────────┘           └─────────────────┘
```

#### Code Location

- **Extraction**: `src/lib/mermaid.ts:extractMermaidBlocks()`
- **Rendering**: `src/lib/mermaid.ts:renderMermaidToPng()`
- **Upload**: `src/lib/storage.ts:uploadImageToDrive()`
- **Embedding**: `src/lib/google-docs.ts:processParagraph()` (placeholder replacement)

#### Security Measures

1. **Input Validation**: Rejects suspicious patterns before rendering
   ```typescript
   const suspiciousPatterns = [
     /<script/i,
     /javascript:/i,
     /on\w+\s*=/i,
     /data:\s*text\/html/i,
   ]
   ```

2. **JavaScript Context**: Code passed via JS string literal, not HTML
   ```typescript
   const jsEscapedCode = mermaidCode
     .replace(/\\/g, '\\\\')
     .replace(/`/g, '\\`')
     .replace(/\$/g, '\\$')
   ```

3. **Chromium Sandbox**: Enabled by default, configurable for containers

---

### Live Preview

Real-time Markdown preview using `react-markdown` with custom styling.

#### Components

- **Editor**: Plain `<textarea>` with styling
- **Preview**: `<MarkdownPreview>` component
- **Mobile**: Tab-based switching between editor and preview

#### Code Location

- **Dashboard**: `src/app/dashboard/page.tsx`
- **Preview Component**: `src/components/MarkdownPreview.tsx`

#### Preview Features

| Feature | Implementation |
|---------|---------------|
| GFM Support | `remark-gfm` plugin |
| Code Highlighting | Custom CSS with dark theme |
| Mermaid Preview | Placeholder badges (not rendered) |
| Tables | Styled with borders and header bg |
| Blockquotes | Purple left border styling |

#### Example Usage

```tsx
import MarkdownPreview from '@/components/MarkdownPreview'

<MarkdownPreview content={markdownText} />
```

---

### Document History

Tracks all conversion attempts with status and direct links to Google Docs.

#### Document States

| Status | Description | Visual |
|--------|-------------|--------|
| `draft` | Not yet converted | Gray badge |
| `converting` | Conversion in progress | Yellow badge |
| `completed` | Successfully created | Green badge with link |
| `failed` | Conversion error | Red badge |

#### Data Model

```prisma
model Document {
  id              String   @id @default(cuid())
  userId          String
  title           String
  markdownContent String   @db.Text
  googleDocId     String?
  googleDocUrl    String?
  status          String   @default("draft")
  createdAt       DateTime @default(now())
  updatedAt       DateTime @updatedAt
}
```

#### API Endpoint

```bash
GET /api/convert
# Returns: { documents: Document[] }
```

---

## Supported Markdown Elements

### Text Formatting

| Markdown | Google Docs Result |
|----------|-------------------|
| `**bold**` | Bold text |
| `*italic*` | Italic text |
| `` `code` `` | Roboto Mono, gray background |
| `[link](url)` | Blue underlined hyperlink |

### Headings

| Markdown | Google Docs Style |
|----------|------------------|
| `# H1` | HEADING_1 |
| `## H2` | HEADING_2 |
| `### H3` | HEADING_3 |
| `#### H4` | HEADING_4 |
| `##### H5` | HEADING_5 |
| `###### H6` | HEADING_6 |

### Lists

**Unordered:**
```markdown
- Item 1
- Item 2
  - Nested item
```
→ Bullet preset: `BULLET_DISC_CIRCLE_SQUARE`

**Ordered:**
```markdown
1. First
2. Second
3. Third
```
→ Bullet preset: `NUMBERED_DECIMAL_NESTED`

### Code Blocks

```markdown
    ```javascript
    const x = 1;
    ```
```
→ Roboto Mono, 9pt, dark background (#1f1f24), light text

### Blockquotes

```markdown
> This is a quote
```
→ Indented, italic, blue color (#1a4d99), light blue background

### Tables

```markdown
| Header 1 | Header 2 |
|----------|----------|
| Cell 1   | Cell 2   |
```
→ Monospace text, bold header with gray background

### Horizontal Rules

```markdown
---
```
→ Dashed line: `───────────────────────────────`

---

## Mermaid Diagram Types

All standard Mermaid diagram types are supported:

### Flowchart

```mermaid
graph TD
    A[Start] --> B{Decision}
    B -->|Yes| C[Action 1]
    B -->|No| D[Action 2]
    C --> E[End]
    D --> E
```

### Sequence Diagram

```mermaid
sequenceDiagram
    participant User
    participant Server
    participant Database
    User->>Server: Request
    Server->>Database: Query
    Database-->>Server: Result
    Server-->>User: Response
```

### Class Diagram

```mermaid
classDiagram
    class Animal {
        +String name
        +makeSound()
    }
    class Dog {
        +bark()
    }
    Animal <|-- Dog
```

### State Diagram

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Processing: Start
    Processing --> Complete: Success
    Processing --> Error: Failure
    Complete --> [*]
    Error --> Idle: Retry
```

### Entity Relationship

```mermaid
erDiagram
    USER ||--o{ ORDER : places
    ORDER ||--|{ LINE_ITEM : contains
    PRODUCT ||--o{ LINE_ITEM : "ordered in"
```

### Gantt Chart

```mermaid
gantt
    title Project Timeline
    dateFormat  YYYY-MM-DD
    section Phase 1
    Task 1      :a1, 2024-01-01, 30d
    Task 2      :after a1, 20d
```

### Pie Chart

```mermaid
pie title Distribution
    "Category A" : 40
    "Category B" : 30
    "Category C" : 30
```

---

## User Interface

### Landing Page (`/`)

**Components:**
- Hero section with gradient background
- Problem/solution cards
- How it works steps
- CTA button

**Key Features:**
- Gradient text effects
- Animated hover states
- Mobile responsive

### Dashboard (`/dashboard`)

**Layout:**
```
┌─────────────────────────────────────────────────────────────┐
│  Header: Logo + User Avatar                                  │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  ┌─────────────────────────┐  ┌─────────────────────────┐   │
│  │      Editor Panel       │  │     Preview Panel       │   │
│  │  ┌───────────────────┐  │  │  ┌───────────────────┐  │   │
│  │  │ Title Input       │  │  │  │ Rendered Preview  │  │   │
│  │  ├───────────────────┤  │  │  │                   │  │   │
│  │  │                   │  │  │  │                   │  │   │
│  │  │ Markdown Textarea │  │  │  │                   │  │   │
│  │  │                   │  │  │  │                   │  │   │
│  │  │                   │  │  │  │                   │  │   │
│  │  └───────────────────┘  │  │  └───────────────────┘  │   │
│  │  [Export Button]        │  │                          │   │
│  └─────────────────────────┘  └─────────────────────────┘   │
│                                                              │
├─────────────────────────────────────────────────────────────┤
│  Recent Documents Table                                      │
│  ┌─────────────────────────────────────────────────────────┐│
│  │ Title       │ Status     │ Created    │ Action         ││
│  │─────────────│────────────│────────────│────────────────││
│  │ My Doc      │ Completed  │ 2 min ago  │ [Open]         ││
│  │ Draft       │ Draft      │ 1 hour ago │                ││
│  └─────────────────────────────────────────────────────────┘│
└─────────────────────────────────────────────────────────────┘
```

**Mobile Layout:**
- Tab-based editor/preview switching
- Floating export button
- Collapsible document history

---

## API Reference

### Convert Document

**Endpoint:** `POST /api/convert`

**Headers:**
```
Content-Type: application/json
Cookie: next-auth.session-token=...
```

**Request Body:**
```json
{
  "title": "My Document",
  "markdown": "# Hello World\n\nThis is content."
}
```

**Success Response (200):**
```json
{
  "success": true,
  "documentId": "clx1abc123",
  "googleDocUrl": "https://docs.google.com/document/d/1abc.../edit"
}
```

**Error Responses:**

| Status | Response | Cause |
|--------|----------|-------|
| 400 | `{"error": "Title and markdown content are required"}` | Missing fields |
| 401 | `{"error": "Unauthorized"}` | Not logged in |
| 401 | `{"error": "Google account not linked"}` | No OAuth tokens |
| 500 | `{"error": "Failed to convert document"}` | Server error |

---

### List Documents

**Endpoint:** `GET /api/convert`

**Headers:**
```
Cookie: next-auth.session-token=...
```

**Success Response (200):**
```json
{
  "documents": [
    {
      "id": "clx1abc123",
      "title": "My Document",
      "markdownContent": "# Hello...",
      "googleDocId": "1abc...",
      "googleDocUrl": "https://docs.google.com/document/d/1abc.../edit",
      "status": "completed",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:31:00.000Z"
    }
  ]
}
```

---

## Extending Features

### Adding New Markdown Elements

1. **Identify the AST node type** in `mdast` types
2. **Add a processor function** in `google-docs.ts`:
   ```typescript
   function processNewElement(
     builder: DocBuilder,
     node: NewElementType
   ): void {
     // Generate API requests
   }
   ```
3. **Register in switch statement** in `processNode()`:
   ```typescript
   case 'newElement':
     processNewElement(builder, node)
     break
   ```

### Adding New Diagram Types

Mermaid automatically supports new diagram types. Just ensure:
1. Mermaid CDN version is updated in `mermaid.ts`
2. Diagram syntax passes validation (no script injection)

### Customizing Styles

**Preview styling:** Edit `src/components/MarkdownPreview.tsx`
**Google Docs styling:** Modify `textStyle` objects in `google-docs.ts`

Example - Change heading colors:
```typescript
// In processHeading()
builder.requests.push({
  updateTextStyle: {
    range: { startIndex, endIndex },
    textStyle: {
      foregroundColor: {
        color: { rgbColor: { red: 0.4, green: 0.1, blue: 0.9 } }
      }
    },
    fields: 'foregroundColor'
  }
})
```

### Adding Image Support

To add inline image support (not just Mermaid):

1. **Extract image references** from markdown
2. **Download/validate images**
3. **Upload to Drive** via `uploadImageToDrive()`
4. **Insert inline** via `insertInlineImage` request

---

## Troubleshooting

### Common Issues

| Issue | Cause | Solution |
|-------|-------|----------|
| "Failed to convert document" | Token expired | Re-authenticate with Google |
| Mermaid timeout | Complex diagram | Simplify or increase timeout |
| Tables misaligned | Long content | Tables use fixed-width font |
| Images not loading | Drive permissions | Check OAuth scopes |

### Debug Mode

Enable detailed logging:
```bash
# In development
DEBUG=docmaid:* npm run dev
```

### Checking OAuth Tokens

```typescript
// In route handler
const account = await prisma.account.findFirst({
  where: { userId, provider: 'google' }
})
console.log('Token expires:', account.expires_at)
console.log('Has refresh token:', !!account.refresh_token)
```
