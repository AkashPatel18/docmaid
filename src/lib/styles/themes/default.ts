/**
 * Default Theme - Professional Documentation Style
 *
 * A clean, professional theme suitable for PRDs, technical docs, and business documents.
 * This theme is used by both the Preview component and Google Docs export.
 */

import {
  DocumentTheme,
  hexToColor,
  createFont,
} from '../types'

export const defaultTheme: DocumentTheme = {
  id: 'default',
  name: 'Professional',
  description: 'Clean, professional styling for documentation',

  // Base styles
  base: {
    font: createFont('Inter', 11, 400, 'sans-serif'),
    textColor: hexToColor('#1f2937'),      // Gray 800
    backgroundColor: hexToColor('#ffffff'),
    lineHeight: 1.6,
  },

  // Headings
  headings: {
    h1: {
      text: {
        font: createFont('Inter', 24, 700),
        color: hexToColor('#111827'),       // Gray 900
      },
      spacing: { before: 24, after: 16 },
    },
    h2: {
      text: {
        font: createFont('Inter', 20, 600),
        color: hexToColor('#111827'),
      },
      spacing: { before: 20, after: 12 },
    },
    h3: {
      text: {
        font: createFont('Inter', 16, 600),
        color: hexToColor('#1f2937'),       // Gray 800
      },
      spacing: { before: 16, after: 8 },
    },
    h4: {
      text: {
        font: createFont('Inter', 14, 600),
        color: hexToColor('#1f2937'),
      },
      spacing: { before: 12, after: 6 },
    },
    h5: {
      text: {
        font: createFont('Inter', 12, 600),
        color: hexToColor('#374151'),       // Gray 700
      },
      spacing: { before: 10, after: 4 },
    },
    h6: {
      text: {
        font: createFont('Inter', 11, 600),
        color: hexToColor('#4b5563'),       // Gray 600
      },
      spacing: { before: 8, after: 4 },
    },
  },

  // Paragraph
  paragraph: {
    text: {
      font: createFont('Inter', 11, 400),
      color: hexToColor('#1f2937'),
    },
    spacing: { before: 0, after: 12 },
  },

  // Code block
  codeBlock: {
    text: {
      font: createFont('JetBrains Mono', 10, 400, 'monospace'),
      color: hexToColor('#e5e7eb'),         // Gray 200 (light text)
      backgroundColor: hexToColor('#1f2937'), // Gray 800 (dark bg)
    },
    spacing: { before: 12, after: 12, indent: 0 },
    border: {
      width: 0,
      color: hexToColor('#374151'),
      style: 'solid',
      radius: 8,
    },
    showLanguageBadge: true,
    languageBadgeColor: hexToColor('#6c13e7'), // Purple
  },

  // Inline code
  inlineCode: {
    text: {
      font: createFont('JetBrains Mono', 10, 400, 'monospace'),
      color: hexToColor('#be185d'),         // Pink 700
      backgroundColor: hexToColor('#fce7f3'), // Pink 100
    },
    padding: { horizontal: 4, vertical: 2 },
    border: {
      width: 0,
      color: hexToColor('#fbcfe8'),
      style: 'solid',
      radius: 4,
    },
  },

  // Blockquote
  blockquote: {
    text: {
      font: createFont('Inter', 11, 400),
      color: hexToColor('#4b5563'),         // Gray 600
      italic: true,
    },
    spacing: { before: 12, after: 12, indent: 16 },
    border: {
      left: {
        width: 4,
        color: hexToColor('#6c13e7'),       // Purple (brand color)
        style: 'solid',
      },
    },
  },

  // Lists
  list: {
    text: {
      font: createFont('Inter', 11, 400),
      color: hexToColor('#1f2937'),
    },
    spacing: { before: 4, after: 4, indent: 24 },
    bulletColor: hexToColor('#6c13e7'),     // Purple
    orderedStyle: 'decimal',
    unorderedStyle: 'disc',
  },

  // Table
  table: {
    text: {
      font: createFont('Inter', 10, 400),
      color: hexToColor('#1f2937'),
    },
    headerText: {
      font: createFont('Inter', 10, 600),
      color: hexToColor('#111827'),
      backgroundColor: hexToColor('#f3f4f6'), // Gray 100
    },
    headerBackground: hexToColor('#f3f4f6'),
    cellPadding: 12,
    borderColor: hexToColor('#e5e7eb'),     // Gray 200
    alternateRowBackground: hexToColor('#f9fafb'), // Gray 50
  },

  // Links
  link: {
    text: {
      color: hexToColor('#6c13e7'),         // Purple (brand)
      underline: true,
    },
    hoverColor: hexToColor('#5b10c4'),      // Darker purple
  },

  // Horizontal rule
  horizontalRule: {
    color: hexToColor('#e5e7eb'),           // Gray 200
    thickness: 1,
    spacing: { before: 24, after: 24 },
  },

  // Images
  image: {
    maxWidth: 500,
    alignment: 'center',
    spacing: { before: 16, after: 16 },
  },
}

export default defaultTheme
