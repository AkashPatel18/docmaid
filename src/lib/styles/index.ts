/**
 * Style Engine
 *
 * Unified styling system for Docmaid that ensures consistency between
 * the markdown preview and exported Google Docs.
 *
 * Usage:
 * ```typescript
 * import { getTheme, createDocsStyleHelper, createCssStyleHelper } from '@/lib/styles'
 *
 * const theme = getTheme('default')
 *
 * // For Google Docs export
 * const docsStyles = createDocsStyleHelper(theme)
 *
 * // For Preview component
 * const cssStyles = createCssStyleHelper(theme)
 * ```
 *
 * To add a new theme:
 * 1. Create a new file in `themes/` (e.g., `themes/minimal.ts`)
 * 2. Export it from `themes/index.ts`
 */

// Types
export * from './types'

// Themes
export { getTheme, listThemes, themes, defaultTheme } from './themes'

// Adapters
export { createDocsStyleHelper } from './adapters/google-docs'
export {
  createCssStyleHelper,
  generateCssVariables,
  generatePreviewStyles,
} from './adapters/css'
