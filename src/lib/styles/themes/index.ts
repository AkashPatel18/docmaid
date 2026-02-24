/**
 * Theme Registry
 *
 * Export all available themes and provide a getter function.
 * To add a new theme:
 * 1. Create a new file in this directory (e.g., minimal.ts)
 * 2. Import and add it to the themes object below
 */

import { DocumentTheme } from '../types'
import { defaultTheme } from './default'

// Register all available themes
export const themes: Record<string, DocumentTheme> = {
  default: defaultTheme,
  // Future themes:
  // minimal: minimalTheme,
  // corporate: corporateTheme,
  // academic: academicTheme,
}

// Get theme by ID (falls back to default)
export function getTheme(themeId: string = 'default'): DocumentTheme {
  return themes[themeId] || themes.default
}

// List all available themes
export function listThemes(): Array<{ id: string; name: string; description: string }> {
  return Object.values(themes).map((theme) => ({
    id: theme.id,
    name: theme.name,
    description: theme.description,
  }))
}

export { defaultTheme }
