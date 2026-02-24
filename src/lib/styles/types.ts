/**
 * Style Engine Type Definitions
 *
 * This file defines the structure for document styling themes.
 * Both Preview (CSS) and Google Docs (API) adapters consume these types.
 */

// Color can be hex string or RGB object
export interface RGBColor {
  red: number    // 0-1
  green: number  // 0-1
  blue: number   // 0-1
}

export interface ColorValue {
  hex: string      // For CSS: "#6c13e7"
  rgb: RGBColor    // For Google Docs API: { red: 0.42, green: 0.07, blue: 0.91 }
}

// Font configuration
export interface FontConfig {
  family: string
  fallback: string
  size: number        // in points
  lineHeight?: number // multiplier
  weight?: number     // 400, 500, 600, 700, etc.
}

// Text style configuration
export interface TextStyle {
  font?: Partial<FontConfig>
  color?: ColorValue
  backgroundColor?: ColorValue
  bold?: boolean
  italic?: boolean
  underline?: boolean
}

// Spacing configuration (in points)
export interface SpacingConfig {
  before: number
  after: number
  indent?: number
  firstLineIndent?: number
}

// Border configuration
export interface BorderConfig {
  width: number
  color: ColorValue
  style: 'solid' | 'dashed' | 'dotted'
  radius?: number
}

// Element-specific styles
export interface HeadingStyle {
  text: TextStyle
  spacing: SpacingConfig
}

export interface ParagraphStyle {
  text: TextStyle
  spacing: SpacingConfig
}

export interface CodeBlockStyle {
  text: TextStyle
  spacing: SpacingConfig
  border?: BorderConfig
  showLanguageBadge?: boolean
  languageBadgeColor?: ColorValue
}

export interface InlineCodeStyle {
  text: TextStyle
  padding?: { horizontal: number; vertical: number }
  border?: BorderConfig
}

export interface BlockquoteStyle {
  text: TextStyle
  spacing: SpacingConfig
  border?: {
    left: BorderConfig
  }
}

export interface ListStyle {
  text: TextStyle
  spacing: SpacingConfig
  bulletColor?: ColorValue
  orderedStyle: 'decimal' | 'alpha' | 'roman'
  unorderedStyle: 'disc' | 'circle' | 'square'
}

export interface TableStyle {
  text: TextStyle
  headerText: TextStyle
  headerBackground: ColorValue
  cellPadding: number
  borderColor: ColorValue
  alternateRowBackground?: ColorValue
}

export interface LinkStyle {
  text: TextStyle
  hoverColor?: ColorValue
}

export interface HorizontalRuleStyle {
  color: ColorValue
  thickness: number
  spacing: SpacingConfig
}

export interface ImageStyle {
  maxWidth: number  // in points
  alignment: 'left' | 'center' | 'right'
  spacing: SpacingConfig
}

// Complete theme definition
export interface DocumentTheme {
  id: string
  name: string
  description: string

  // Base styles
  base: {
    font: FontConfig
    textColor: ColorValue
    backgroundColor: ColorValue
    lineHeight: number
  }

  // Element styles
  headings: {
    h1: HeadingStyle
    h2: HeadingStyle
    h3: HeadingStyle
    h4: HeadingStyle
    h5: HeadingStyle
    h6: HeadingStyle
  }

  paragraph: ParagraphStyle
  codeBlock: CodeBlockStyle
  inlineCode: InlineCodeStyle
  blockquote: BlockquoteStyle
  list: ListStyle
  table: TableStyle
  link: LinkStyle
  horizontalRule: HorizontalRuleStyle
  image: ImageStyle
}

// Helper function to create ColorValue from hex
export function hexToColor(hex: string): ColorValue {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  if (!result) {
    throw new Error(`Invalid hex color: ${hex}`)
  }

  return {
    hex: hex.startsWith('#') ? hex : `#${hex}`,
    rgb: {
      red: parseInt(result[1], 16) / 255,
      green: parseInt(result[2], 16) / 255,
      blue: parseInt(result[3], 16) / 255,
    },
  }
}

// Helper to create font config
export function createFont(
  family: string,
  size: number,
  weight: number = 400,
  fallback: string = 'sans-serif'
): FontConfig {
  return { family, size, weight, fallback }
}
