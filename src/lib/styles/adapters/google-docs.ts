/**
 * Google Docs Style Adapter
 *
 * Converts theme styles to Google Docs API request format.
 * This adapter translates the unified theme format into the specific
 * structure required by the Google Docs batchUpdate API.
 */

import { docs_v1 } from 'googleapis'
import {
  DocumentTheme,
  TextStyle,
  ColorValue,
  FontConfig,
  SpacingConfig,
} from '../types'

// Convert ColorValue to Google Docs color format
export function toDocsColor(color: ColorValue): docs_v1.Schema$OptionalColor {
  return {
    color: {
      rgbColor: {
        red: color.rgb.red,
        green: color.rgb.green,
        blue: color.rgb.blue,
      },
    },
  }
}

// Convert FontConfig to Google Docs font format
export function toDocsFont(font: FontConfig): {
  weightedFontFamily?: docs_v1.Schema$WeightedFontFamily
  fontSize?: docs_v1.Schema$Dimension
} {
  const result: {
    weightedFontFamily?: docs_v1.Schema$WeightedFontFamily
    fontSize?: docs_v1.Schema$Dimension
  } = {}

  if (font.family) {
    result.weightedFontFamily = {
      fontFamily: mapFontFamily(font.family),
      weight: font.weight || 400,
    }
  }

  if (font.size) {
    result.fontSize = {
      magnitude: font.size,
      unit: 'PT',
    }
  }

  return result
}

// Map font family names to Google Docs supported fonts
function mapFontFamily(family: string): string {
  const fontMap: Record<string, string> = {
    'Inter': 'Arial',  // Google Docs doesn't have Inter, use Arial
    'JetBrains Mono': 'Roboto Mono',
    'Fira Code': 'Roboto Mono',
    'Source Code Pro': 'Roboto Mono',
  }
  return fontMap[family] || family
}

// Convert TextStyle to Google Docs text style
export function toDocsTextStyle(
  textStyle: TextStyle,
  theme: DocumentTheme
): { style: docs_v1.Schema$TextStyle; fields: string[] } {
  const style: docs_v1.Schema$TextStyle = {}
  const fields: string[] = []

  if (textStyle.font) {
    const font = { ...theme.base.font, ...textStyle.font }
    const docsFont = toDocsFont(font as FontConfig)

    if (docsFont.weightedFontFamily) {
      style.weightedFontFamily = docsFont.weightedFontFamily
      fields.push('weightedFontFamily')
    }
    if (docsFont.fontSize) {
      style.fontSize = docsFont.fontSize
      fields.push('fontSize')
    }
  }

  if (textStyle.color) {
    style.foregroundColor = toDocsColor(textStyle.color)
    fields.push('foregroundColor')
  }

  if (textStyle.backgroundColor) {
    style.backgroundColor = toDocsColor(textStyle.backgroundColor)
    fields.push('backgroundColor')
  }

  if (textStyle.bold !== undefined) {
    style.bold = textStyle.bold
    fields.push('bold')
  }

  if (textStyle.italic !== undefined) {
    style.italic = textStyle.italic
    fields.push('italic')
  }

  if (textStyle.underline !== undefined) {
    style.underline = textStyle.underline
    fields.push('underline')
  }

  return { style, fields }
}

// Convert SpacingConfig to Google Docs paragraph style
export function toDocsParagraphStyle(
  spacing: SpacingConfig
): { style: docs_v1.Schema$ParagraphStyle; fields: string[] } {
  const style: docs_v1.Schema$ParagraphStyle = {}
  const fields: string[] = []

  if (spacing.before) {
    style.spaceAbove = { magnitude: spacing.before, unit: 'PT' }
    fields.push('spaceAbove')
  }

  if (spacing.after) {
    style.spaceBelow = { magnitude: spacing.after, unit: 'PT' }
    fields.push('spaceBelow')
  }

  if (spacing.indent) {
    style.indentStart = { magnitude: spacing.indent, unit: 'PT' }
    fields.push('indentStart')
  }

  if (spacing.firstLineIndent) {
    style.indentFirstLine = { magnitude: spacing.firstLineIndent, unit: 'PT' }
    fields.push('indentFirstLine')
  }

  return { style, fields }
}

// Get heading style for Google Docs
export function getHeadingStyle(
  theme: DocumentTheme,
  level: 1 | 2 | 3 | 4 | 5 | 6
): {
  namedStyleType: string
  textStyle: docs_v1.Schema$TextStyle
  textFields: string[]
} {
  const headingKey = `h${level}` as keyof typeof theme.headings
  const heading = theme.headings[headingKey]
  const { style: textStyle, fields: textFields } = toDocsTextStyle(heading.text, theme)

  const namedStyleMap: Record<number, string> = {
    1: 'HEADING_1',
    2: 'HEADING_2',
    3: 'HEADING_3',
    4: 'HEADING_4',
    5: 'HEADING_5',
    6: 'HEADING_6',
  }

  return {
    namedStyleType: namedStyleMap[level],
    textStyle,
    textFields,
  }
}

// Get code block style for Google Docs
export function getCodeBlockStyle(theme: DocumentTheme): {
  textStyle: docs_v1.Schema$TextStyle
  textFields: string[]
} {
  const codeBlock = theme.codeBlock
  const { style, fields } = toDocsTextStyle(codeBlock.text, theme)

  // Ensure monospace font for code
  if (!style.weightedFontFamily) {
    style.weightedFontFamily = { fontFamily: 'Roboto Mono', weight: 400 }
    fields.push('weightedFontFamily')
  }

  return { textStyle: style, textFields: fields }
}

// Get inline code style for Google Docs
export function getInlineCodeStyle(theme: DocumentTheme): {
  textStyle: docs_v1.Schema$TextStyle
  textFields: string[]
} {
  const inlineCode = theme.inlineCode
  const { style, fields } = toDocsTextStyle(inlineCode.text, theme)

  // Ensure monospace font
  if (!style.weightedFontFamily) {
    style.weightedFontFamily = { fontFamily: 'Roboto Mono', weight: 400 }
    fields.push('weightedFontFamily')
  }

  return { textStyle: style, textFields: fields }
}

// Get blockquote style for Google Docs
export function getBlockquoteStyle(theme: DocumentTheme): {
  textStyle: docs_v1.Schema$TextStyle
  textFields: string[]
  paragraphStyle: docs_v1.Schema$ParagraphStyle
  paragraphFields: string[]
} {
  const blockquote = theme.blockquote
  const { style: textStyle, fields: textFields } = toDocsTextStyle(blockquote.text, theme)
  const { style: paragraphStyle, fields: paragraphFields } = toDocsParagraphStyle(blockquote.spacing)

  return { textStyle, textFields, paragraphStyle, paragraphFields }
}

// Get table styles for Google Docs
export function getTableStyle(theme: DocumentTheme): {
  headerTextStyle: docs_v1.Schema$TextStyle
  headerTextFields: string[]
  cellTextStyle: docs_v1.Schema$TextStyle
  cellTextFields: string[]
} {
  const table = theme.table
  const { style: headerTextStyle, fields: headerTextFields } = toDocsTextStyle(table.headerText, theme)
  const { style: cellTextStyle, fields: cellTextFields } = toDocsTextStyle(table.text, theme)

  return { headerTextStyle, headerTextFields, cellTextStyle, cellTextFields }
}

// Get link style for Google Docs
export function getLinkStyle(theme: DocumentTheme): {
  textStyle: docs_v1.Schema$TextStyle
  textFields: string[]
} {
  const link = theme.link
  const { style, fields } = toDocsTextStyle(link.text, theme)

  return { textStyle: style, textFields: fields }
}

// Export a complete style helper object
export function createDocsStyleHelper(theme: DocumentTheme) {
  return {
    heading: (level: 1 | 2 | 3 | 4 | 5 | 6) => getHeadingStyle(theme, level),
    codeBlock: () => getCodeBlockStyle(theme),
    inlineCode: () => getInlineCodeStyle(theme),
    blockquote: () => getBlockquoteStyle(theme),
    table: () => getTableStyle(theme),
    link: () => getLinkStyle(theme),
    toColor: toDocsColor,
    toFont: toDocsFont,
    toTextStyle: (textStyle: TextStyle) => toDocsTextStyle(textStyle, theme),
    toParagraphStyle: toDocsParagraphStyle,
  }
}
