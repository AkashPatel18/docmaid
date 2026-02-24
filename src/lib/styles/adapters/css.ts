/**
 * CSS Style Adapter
 *
 * Converts theme styles to CSS/Tailwind format for the preview component.
 * This adapter generates CSS variables and class styles from the theme.
 */

import {
  DocumentTheme,
  TextStyle,
  ColorValue,
  FontConfig,
  SpacingConfig,
  BorderConfig,
} from '../types'

// Convert points to pixels (approximate)
function ptToPx(pt: number): number {
  return Math.round(pt * 1.333)
}

// Convert ColorValue to CSS color
export function toCssColor(color: ColorValue): string {
  return color.hex
}

// Convert FontConfig to CSS properties
export function toCssFont(font: FontConfig): Record<string, string> {
  const css: Record<string, string> = {}

  if (font.family) {
    css.fontFamily = `'${font.family}', ${font.fallback || 'sans-serif'}`
  }
  if (font.size) {
    css.fontSize = `${ptToPx(font.size)}px`
  }
  if (font.weight) {
    css.fontWeight = String(font.weight)
  }
  if (font.lineHeight) {
    css.lineHeight = String(font.lineHeight)
  }

  return css
}

// Convert TextStyle to CSS properties
export function toCssTextStyle(textStyle: TextStyle, baseFont?: FontConfig): Record<string, string> {
  const css: Record<string, string> = {}

  if (textStyle.font) {
    const font = baseFont ? { ...baseFont, ...textStyle.font } : textStyle.font
    Object.assign(css, toCssFont(font as FontConfig))
  }

  if (textStyle.color) {
    css.color = toCssColor(textStyle.color)
  }

  if (textStyle.backgroundColor) {
    css.backgroundColor = toCssColor(textStyle.backgroundColor)
  }

  if (textStyle.bold) {
    css.fontWeight = '700'
  }

  if (textStyle.italic) {
    css.fontStyle = 'italic'
  }

  if (textStyle.underline) {
    css.textDecoration = 'underline'
  }

  return css
}

// Convert SpacingConfig to CSS properties
export function toCssSpacing(spacing: SpacingConfig): Record<string, string> {
  const css: Record<string, string> = {}

  if (spacing.before) {
    css.marginTop = `${ptToPx(spacing.before)}px`
  }
  if (spacing.after) {
    css.marginBottom = `${ptToPx(spacing.after)}px`
  }
  if (spacing.indent) {
    css.paddingLeft = `${ptToPx(spacing.indent)}px`
  }

  return css
}

// Convert BorderConfig to CSS properties
export function toCssBorder(border: BorderConfig, side?: 'left' | 'right' | 'top' | 'bottom'): Record<string, string> {
  const css: Record<string, string> = {}
  const borderValue = `${border.width}px ${border.style} ${toCssColor(border.color)}`

  if (side) {
    css[`border${side.charAt(0).toUpperCase() + side.slice(1)}`] = borderValue
  } else {
    css.border = borderValue
  }

  if (border.radius) {
    css.borderRadius = `${border.radius}px`
  }

  return css
}

// Generate CSS variables from theme
export function generateCssVariables(theme: DocumentTheme): string {
  return `
:root {
  /* Base */
  --theme-font-family: '${theme.base.font.family}', ${theme.base.font.fallback};
  --theme-font-size: ${ptToPx(theme.base.font.size)}px;
  --theme-line-height: ${theme.base.lineHeight};
  --theme-text-color: ${toCssColor(theme.base.textColor)};
  --theme-bg-color: ${toCssColor(theme.base.backgroundColor)};

  /* Headings */
  --theme-h1-size: ${ptToPx(theme.headings.h1.text.font?.size || 24)}px;
  --theme-h2-size: ${ptToPx(theme.headings.h2.text.font?.size || 20)}px;
  --theme-h3-size: ${ptToPx(theme.headings.h3.text.font?.size || 16)}px;

  /* Code */
  --theme-code-font: '${theme.codeBlock.text.font?.family || 'monospace'}', monospace;
  --theme-code-bg: ${toCssColor(theme.codeBlock.text.backgroundColor!)};
  --theme-code-color: ${toCssColor(theme.codeBlock.text.color!)};
  --theme-inline-code-bg: ${toCssColor(theme.inlineCode.text.backgroundColor!)};
  --theme-inline-code-color: ${toCssColor(theme.inlineCode.text.color!)};

  /* Blockquote */
  --theme-blockquote-border: ${toCssColor(theme.blockquote.border?.left.color!)};
  --theme-blockquote-color: ${toCssColor(theme.blockquote.text.color!)};

  /* Table */
  --theme-table-header-bg: ${toCssColor(theme.table.headerBackground)};
  --theme-table-border: ${toCssColor(theme.table.borderColor)};

  /* Links */
  --theme-link-color: ${toCssColor(theme.link.text.color!)};

  /* Accents */
  --theme-accent: ${toCssColor(theme.blockquote.border?.left.color!)};
}
  `.trim()
}

// Generate component-specific CSS classes
export function generatePreviewStyles(theme: DocumentTheme): string {
  const h1 = toCssTextStyle(theme.headings.h1.text, theme.base.font)
  const h2 = toCssTextStyle(theme.headings.h2.text, theme.base.font)
  const h3 = toCssTextStyle(theme.headings.h3.text, theme.base.font)
  const codeBlock = toCssTextStyle(theme.codeBlock.text)
  const inlineCode = toCssTextStyle(theme.inlineCode.text)
  const blockquote = toCssTextStyle(theme.blockquote.text, theme.base.font)
  const link = toCssTextStyle(theme.link.text)

  return `
/* Theme: ${theme.name} */
.markdown-preview {
  font-family: var(--theme-font-family);
  font-size: var(--theme-font-size);
  line-height: var(--theme-line-height);
  color: var(--theme-text-color);
}

.markdown-preview h1 {
  font-size: ${h1.fontSize};
  font-weight: ${h1.fontWeight || 700};
  color: ${h1.color};
  margin-top: ${ptToPx(theme.headings.h1.spacing.before)}px;
  margin-bottom: ${ptToPx(theme.headings.h1.spacing.after)}px;
}

.markdown-preview h2 {
  font-size: ${h2.fontSize};
  font-weight: ${h2.fontWeight || 600};
  color: ${h2.color};
  margin-top: ${ptToPx(theme.headings.h2.spacing.before)}px;
  margin-bottom: ${ptToPx(theme.headings.h2.spacing.after)}px;
}

.markdown-preview h3 {
  font-size: ${h3.fontSize};
  font-weight: ${h3.fontWeight || 600};
  color: ${h3.color};
  margin-top: ${ptToPx(theme.headings.h3.spacing.before)}px;
  margin-bottom: ${ptToPx(theme.headings.h3.spacing.after)}px;
}

.markdown-preview pre {
  font-family: ${codeBlock.fontFamily};
  font-size: ${codeBlock.fontSize};
  background-color: ${codeBlock.backgroundColor};
  color: ${codeBlock.color};
  padding: 16px;
  border-radius: ${theme.codeBlock.border?.radius || 8}px;
  overflow-x: auto;
}

.markdown-preview code:not(pre code) {
  font-family: ${inlineCode.fontFamily};
  font-size: ${inlineCode.fontSize};
  background-color: ${inlineCode.backgroundColor};
  color: ${inlineCode.color};
  padding: ${theme.inlineCode.padding?.vertical || 2}px ${theme.inlineCode.padding?.horizontal || 4}px;
  border-radius: ${theme.inlineCode.border?.radius || 4}px;
}

.markdown-preview blockquote {
  color: ${blockquote.color};
  font-style: ${blockquote.fontStyle || 'italic'};
  padding-left: ${ptToPx(theme.blockquote.spacing.indent || 16)}px;
  border-left: ${theme.blockquote.border?.left.width}px solid ${toCssColor(theme.blockquote.border?.left.color!)};
  margin: ${ptToPx(theme.blockquote.spacing.before)}px 0 ${ptToPx(theme.blockquote.spacing.after)}px 0;
}

.markdown-preview a {
  color: ${link.color};
  text-decoration: ${link.textDecoration || 'underline'};
}

.markdown-preview a:hover {
  color: ${theme.link.hoverColor ? toCssColor(theme.link.hoverColor) : link.color};
}

.markdown-preview table {
  border-collapse: collapse;
  width: 100%;
  margin: 16px 0;
}

.markdown-preview th {
  background-color: ${toCssColor(theme.table.headerBackground)};
  font-weight: ${theme.table.headerText.font?.weight || 600};
  padding: ${theme.table.cellPadding}px;
  border: 1px solid ${toCssColor(theme.table.borderColor)};
  text-align: left;
}

.markdown-preview td {
  padding: ${theme.table.cellPadding}px;
  border: 1px solid ${toCssColor(theme.table.borderColor)};
}

.markdown-preview tr:nth-child(even) {
  background-color: ${theme.table.alternateRowBackground ? toCssColor(theme.table.alternateRowBackground) : 'transparent'};
}

.markdown-preview hr {
  border: none;
  border-top: ${theme.horizontalRule.thickness}px solid ${toCssColor(theme.horizontalRule.color)};
  margin: ${ptToPx(theme.horizontalRule.spacing.before)}px 0 ${ptToPx(theme.horizontalRule.spacing.after)}px 0;
}

.markdown-preview ul, .markdown-preview ol {
  padding-left: ${ptToPx(theme.list.spacing.indent || 24)}px;
}

.markdown-preview li {
  margin: ${ptToPx(theme.list.spacing.before)}px 0 ${ptToPx(theme.list.spacing.after)}px 0;
}

.markdown-preview li::marker {
  color: ${toCssColor(theme.list.bulletColor!)};
}
  `.trim()
}

// Create a style helper for use in components
export function createCssStyleHelper(theme: DocumentTheme) {
  return {
    variables: () => generateCssVariables(theme),
    previewStyles: () => generatePreviewStyles(theme),
    toColor: toCssColor,
    toFont: toCssFont,
    toTextStyle: (textStyle: TextStyle) => toCssTextStyle(textStyle, theme.base.font),
    toSpacing: toCssSpacing,
    toBorder: toCssBorder,
  }
}
