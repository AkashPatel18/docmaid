# Markdown to Google Docs Conversion Roadmap

> **Current State**: MVP (~40-50% of expected markdown features supported)
> **Goal**: Production-ready converter that handles 95%+ of real-world markdown

---

## Priority 0: Styling Parity (Preview ≠ Output)

**This is the #1 problem.** Users see a beautiful preview but get a bland Google Doc. This destroys trust.

### Current Gap Analysis

| Element | Preview (MarkdownPreview.tsx) | Google Docs Output | Gap |
|---------|------------------------------|-------------------|-----|
| **H1** | 3xl bold, border-bottom, pb-3, mb-6 | Default HEADING_1 (just larger text) | No border, weak hierarchy |
| **H2** | 2xl bold, border-bottom, pb-2, mb-4 | Default HEADING_2 | No border, bland |
| **H3** | xl semi-bold, mb-3, mt-6 | Default HEADING_3 | Weak visual weight |
| **Code blocks** | Dark bg (gray-900), rounded-2xl, language badge | Light gray bg, no badge | Completely different look |
| **Inline code** | Gray bg, purple text, rounded, border | Gray bg, dark text | Missing brand color |
| **Blockquotes** | Purple left border, purple tint bg, rounded-r | Gray left border, italic, no bg | No brand, no polish |
| **Tables** | Real table, borders, header bg, hover states | **Monospace text lines** | Broken |
| **Links** | Purple, underline with decoration | Blue, underline | Missing brand |

### 0.1 Custom Document Styles (updateDocumentStyle)
- **What**: Override Google Docs default heading styles at document level
- **Why**: `namedStyleType: 'HEADING_1'` uses Google's bland defaults
- **Implementation**:
  ```
  Use updateDocumentStyle request to set:
  - HEADING_1: 24pt, bold, RGB brand color, space after
  - HEADING_2: 18pt, bold, space after
  - HEADING_3: 14pt, semi-bold
  - NORMAL_TEXT: 11pt, 1.15 line spacing
  ```
- **Effort**: Medium
- **File**: `src/lib/google-docs.ts`

### 0.2 Heading Bottom Borders
- **What**: Add border-bottom to H1 and H2 like preview shows
- **Why**: Creates visual hierarchy, matches preview
- **Implementation**:
  - After inserting heading, use `updateParagraphStyle` with `borderBottom`
  - H1: 2pt solid border, H2: 1pt solid border
- **Effort**: Low
- **File**: `src/lib/google-docs.ts` - `processHeading()` function

### 0.3 Code Block Dark Theme
- **What**: Use dark background for code blocks like preview
- **Why**: Preview shows gray-900 bg, output shows light gray - jarring difference
- **Implementation**:
  - Change `codeBackground` from light (#F8F8FA) to dark (#1f2937)
  - Change `codeText` from dark to light (#f3f4f6)
  - Consider: dark theme may not print well - could add a "print-friendly" option
- **Effort**: Low
- **File**: `src/lib/google-docs.ts` - `DOCUMENT_STYLES` constant

### 0.4 Blockquote Background Tint
- **What**: Add subtle background color to blockquotes
- **Why**: Preview has purple tint bg, output has nothing
- **Implementation**:
  - Use `shading` property in paragraph style
  - Match preview's primary-50 color (light purple/brand tint)
- **Effort**: Low
- **File**: `src/lib/google-docs.ts` - `processBlockquote()` function

### 0.5 Brand Color Consistency
- **What**: Use consistent brand colors (purple/primary) instead of generic blue
- **Why**: Links, inline code, blockquotes should match preview's brand feel
- **Implementation**:
  - Update `DOCUMENT_STYLES.colors.link` to match preview's primary-600
  - Update inline code styling
- **Effort**: Low
- **File**: `src/lib/google-docs.ts` - `DOCUMENT_STYLES` constant

### 0.6 Code Block Language Badge
- **What**: Show language name above code block
- **Why**: Preview shows "javascript", "python" badges - helpful for readers
- **Implementation**:
  - Insert language name as small text before code block
  - Style with background color, small font
  - Only show if language is specified
- **Effort**: Low
- **File**: `src/lib/google-docs.ts` - `processCodeBlock()` function

### Design Spec: Target Google Docs Styles

```typescript
// Match MarkdownPreview.tsx visual hierarchy
const BRAND_STYLES = {
  colors: {
    primary600: { red: 0.42, green: 0.07, blue: 0.91 },  // #6c13e7 (from preview)
    primary50: { red: 0.93, green: 0.90, blue: 1.0 },    // Light purple tint
    gray900: { red: 0.12, green: 0.16, blue: 0.22 },     // Code bg
    gray100: { red: 0.96, green: 0.96, blue: 0.96 },     // Code text
  },
  headings: {
    h1: { size: 24, bold: true, borderBottom: 2 },
    h2: { size: 18, bold: true, borderBottom: 1 },
    h3: { size: 14, bold: true, borderBottom: 0 },
  }
}
```

---

## Priority 1: Critical (Blocking User Adoption)

These are dealbreakers - users will abandon the product without these.

### 1.1 Image Support
- **What**: Handle `![alt text](url)` and `![alt text](local-path)` syntax
- **Why**: Images are fundamental to documentation. Without this, technical writers can't use the tool.
- **Implementation**:
  - Detect `image` nodes in AST
  - Download/fetch image from URL
  - Upload to Google Drive (reuse existing storage.ts logic)
  - Insert using `insertInlineImage` API
- **Effort**: Medium
- **File**: `src/lib/google-docs.ts`

### 1.2 Real Google Docs Tables
- **What**: Replace monospace text hack with actual `insertTable` API
- **Why**: Current tables can't be edited, resized, or styled in Google Docs. Looks broken.
- **Implementation**:
  - Use `insertTable` request to create table structure
  - Populate cells with `insertText` at correct indices
  - Apply header styling to first row
  - Handle column alignment from GFM (`:---:`, `:---`, `---:`)
- **Effort**: High (Google Docs table API is complex)
- **File**: `src/lib/google-docs.ts` - `processTable()` function

### 1.3 Task Lists / Checkboxes
- **What**: Handle `- [ ]` (unchecked) and `- [x]` (checked) syntax
- **Why**: Extremely common in GitHub READMEs, project docs, meeting notes
- **Implementation**:
  - Detect `listItem` nodes with `checked` property (remark-gfm provides this)
  - Use Unicode checkbox characters (☐ / ☑) or actual Google Docs checkbox feature
- **Effort**: Low
- **File**: `src/lib/google-docs.ts` - `processList()` function

---

## Priority 2: High (Expected by Users)

Users will notice these missing and may complain, but might still use the tool.

### 2.1 Syntax Highlighting for Code Blocks
- **What**: Color code based on language (```javascript, ```python, etc.)
- **Why**: Code blocks without highlighting look unprofessional
- **Implementation**:
  - Use a library like `highlight.js` or `shiki` to tokenize code
  - Map token types to text styles (keywords = blue, strings = green, etc.)
  - Apply styles via `updateTextStyle` requests
- **Effort**: High
- **File**: `src/lib/google-docs.ts` - `processCodeBlock()` function

### 2.2 Nested Blockquotes
- **What**: Handle `> > nested quote` syntax
- **Why**: Common in email-style replies, documentation
- **Implementation**:
  - Track nesting depth in `processBlockquote()`
  - Increase indentation per level
- **Effort**: Low
- **File**: `src/lib/google-docs.ts` - `processBlockquote()` function

### 2.3 Auto-linking URLs
- **What**: Plain URLs like `https://example.com` should become clickable
- **Why**: Users expect URLs to be clickable without explicit `[text](url)` syntax
- **Implementation**:
  - Add `remark-autolink-headings` or custom URL detection
  - Or handle in `extractTextRuns()` with regex
- **Effort**: Low
- **File**: `src/lib/google-docs.ts`

### 2.4 Hard Line Breaks
- **What**: Handle `\` at end of line or two trailing spaces
- **Why**: Users use these for poetry, addresses, formatted text
- **Implementation**:
  - Detect `break` nodes in AST
  - Insert actual line break without paragraph spacing
- **Effort**: Low
- **File**: `src/lib/google-docs.ts`

---

## Priority 3: Medium (Nice to Have)

Professional users will appreciate these.

### 3.1 Footnotes
- **What**: Handle `[^1]` references and `[^1]: footnote text` definitions
- **Why**: Common in academic and technical documentation
- **Implementation**:
  - Use `remark-footnotes` plugin
  - Render as superscript numbers with footnote section at bottom
- **Effort**: Medium
- **File**: `src/lib/google-docs.ts`

### 3.2 Math/LaTeX Support
- **What**: Handle `$inline$` and `$$block$$` math expressions
- **Why**: Essential for scientific/academic users
- **Implementation**:
  - Use `remark-math` plugin to parse
  - Render to image using MathJax/KaTeX
  - Insert as inline image
- **Effort**: High
- **File**: `src/lib/google-docs.ts`, new `src/lib/math.ts`

### 3.3 Definition Lists
- **What**: Handle `term\n: definition` syntax
- **Why**: Useful for glossaries, API documentation
- **Implementation**:
  - Use `remark-definition-list` plugin
  - Render term as bold, definition as indented paragraph
- **Effort**: Low
- **File**: `src/lib/google-docs.ts`

### 3.4 Emoji Shortcodes
- **What**: Convert `:smile:` to 😄
- **Why**: Common in casual documentation, READMEs
- **Implementation**:
  - Use `remark-emoji` plugin
- **Effort**: Low
- **File**: `src/lib/google-docs.ts` (just add plugin)

### 3.5 Table of Contents Generation
- **What**: Auto-generate TOC from headings
- **Why**: Essential for long documents
- **Implementation**:
  - Collect all headings during first pass
  - Insert TOC at top with internal links (Google Docs bookmarks)
- **Effort**: Medium
- **File**: `src/lib/google-docs.ts`

---

## Priority 4: Low (Polish)

These make the product feel complete.

### 4.1 HTML Tag Support
- **What**: Handle common HTML like `<details>`, `<summary>`, `<kbd>`, `<sub>`, `<sup>`
- **Why**: Power users embed HTML in markdown
- **Implementation**:
  - Use `rehype` to parse HTML nodes
  - Map to closest Google Docs equivalent
- **Effort**: Medium

### 4.2 Superscript/Subscript
- **What**: Handle `^superscript^` and `~subscript~` (some markdown flavors)
- **Why**: Scientific notation, chemical formulas
- **Implementation**:
  - Custom remark plugin or regex detection
  - Use Google Docs `baselineOffset` style
- **Effort**: Low

### 4.3 Highlighted/Marked Text
- **What**: Handle `==highlighted==` syntax
- **Why**: Some markdown editors support this
- **Implementation**:
  - Custom plugin
  - Apply yellow background style
- **Effort**: Low

### 4.4 Abbreviations
- **What**: Handle `*[HTML]: Hyper Text Markup Language` definitions
- **Why**: Technical documentation feature
- **Effort**: Low

---

## Architectural Improvements

### A1. Error Handling & Graceful Degradation
- **Current**: Unknown node types silently dropped (line 169: `default: break`)
- **Fix**: Log warnings, optionally render as plain text
- **Why**: Users should know if something didn't convert

### A2. Conversion Quality Report
- **What**: Return metadata about what was converted and what was skipped
- **Why**: Transparency, helps users understand output

### A3. Large Document Handling
- **What**: Chunk large documents, handle Google API rate limits
- **Why**: Large docs will fail or timeout currently

### A4. Unit Tests
- **What**: Test each node type conversion with fixtures
- **Why**: Prevent regressions, enable confident refactoring

---

## Product Improvements

### P1. Template Selection
- Let users choose document style (Professional, Academic, Minimal, Custom)

### P2. Live Preview
- Show approximate Google Docs output before converting

### P3. Batch Conversion
- Convert multiple markdown files at once

### P4. Partial Conversion Mode
- Convert what you can, mark failures inline

---

## Suggested Implementation Order

### Phase 1: Visual Parity (Make existing features look right)
1. **Custom Document Styles** (P0.1) - Foundation for all heading improvements
2. **Heading Bottom Borders** (P0.2) - Quick win, big visual impact
3. **Brand Color Consistency** (P0.5) - Quick win, cohesive feel
4. **Blockquote Background Tint** (P0.4) - Quick win
5. **Code Block Dark Theme** (P0.3) - Match preview look

### Phase 2: Critical Missing Features
6. **Real Tables** (P1.2) - Current monospace hack is broken
7. **Images** (P1.1) - Unblocks most users
8. **Task Lists** (P1.3) - Quick win, high visibility

### Phase 3: Polish & Expected Features
9. **Code Block Language Badge** (P0.6) - Nice touch
10. **Hard Line Breaks** (P2.4) - Quick win
11. **Auto-linking URLs** (P2.3) - Quick win
12. **Syntax Highlighting** (P2.1) - High effort, high impact
13. **Error Handling** (A1) - Foundation for reliability

### Phase 4: Advanced Features
14. **Nested Blockquotes** (P2.2) - Quick win
15. **Footnotes** (P3.1) - Academic users
16. **Math/LaTeX** (P3.2) - Academic users

---

## Resources

- [Google Docs API Reference](https://developers.google.com/docs/api/reference/rest)
- [Google Docs API Concepts](https://developers.google.com/docs/api/concepts/structure)
- [Unified/Remark Plugins](https://github.com/remarkjs/remark/blob/main/doc/plugins.md)
- [MDAST Spec](https://github.com/syntax-tree/mdast)

---

*Last updated: 2026-02-27*
