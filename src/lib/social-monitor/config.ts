/**
 * Social Media Monitoring Configuration
 *
 * Keywords, influencers, and settings for Twitter monitoring
 */

export const MONITOR_CONFIG = {
  // Keywords to track - tweets containing these are engagement opportunities
  keywords: [
    // Direct product keywords
    'markdown to google docs',
    'convert markdown to docs',
    'markdown google docs',

    // Problem keywords (people experiencing the pain you solve)
    'copy paste markdown',
    'markdown formatting lost',
    'mermaid diagram screenshot',
    'PRD formatting',
    'technical documentation google docs',

    // Tool/workflow keywords
    'markdown editor',
    'documentation workflow',
    'PRD template',
    'technical writing tools',
    'mermaid diagrams',
    'markdown tables',

    // Competitor/alternative keywords
    'notion to google docs',
    'obsidian export',
    'markdown converter',
  ],

  // Hashtags to monitor
  hashtags: [
    '#markdown',
    '#documentation',
    '#devtools',
    '#technicalwriting',
    '#productmanagement',
    '#mermaidjs',
    '#buildinpublic',
  ],

  // Influential accounts in your niche to engage with
  // These are people whose followers are your target audience
  influencers: [
    // Developer advocates & tech influencers
    { handle: 'swyx', name: 'Shawn Wang', category: 'devrel' },
    { handle: 'kentcdodds', name: 'Kent C. Dodds', category: 'developer' },
    { handle: 'raaborgesdev', name: 'Rafa Borges', category: 'developer' },
    { handle: 'jaborges', name: 'Julia Borges', category: 'developer' },

    // Product managers & documentation folks
    { handle: 'shreyas', name: 'Shreyas Doshi', category: 'product' },
    { handle: 'lennysan', name: 'Lenny Rachitsky', category: 'product' },
    { handle: 'johncutlefish', name: 'John Cutler', category: 'product' },

    // Indie hackers & builders
    { handle: 'levelsio', name: 'Pieter Levels', category: 'indiehacker' },
    { handle: 'marckohlbrugge', name: 'Marc Köhlbrugge', category: 'indiehacker' },
    { handle: 'dannypostmaa', name: 'Danny Postma', category: 'indiehacker' },

    // Documentation & technical writing
    { handle: 'readme', name: 'ReadMe', category: 'docs' },
    { handle: 'gitaborges', name: 'GitBook', category: 'docs' },

    // Add more as you discover them
  ],

  // Engagement templates - customize these for your replies
  replyTemplates: {
    // When someone complains about markdown formatting issues
    markdownPain: [
      "I built something for this exact problem! Docmaid converts Markdown to Google Docs with one click - tables, code blocks, even Mermaid diagrams. Happy to share if useful!",
      "This used to drive me crazy too. I ended up building Docmaid to solve it - paste Markdown, get a perfectly formatted Google Doc. Might help your workflow!",
    ],

    // When someone asks for PRD templates
    prdTemplate: [
      "I wrote a detailed PRD template guide with a free Google Docs template: getdocmaid.com/blog/prd-template-google-docs - includes sections for goals, requirements, user stories, and technical specs!",
    ],

    // When someone mentions Mermaid diagrams
    mermaidDiagrams: [
      "Nice diagram! If you ever need to put Mermaid diagrams in Google Docs, Docmaid auto-renders them as images. No more screenshots needed!",
    ],

    // General engagement (use sparingly)
    general: [
      "Great point! Documentation workflows can be such a pain. What tools do you use currently?",
    ],
  },

  // Official Docmaid Twitter handle
  officialHandle: 'getdocmaid',

  // Accounts to ignore (competitors, spam, etc.)
  blocklist: ['getdocmaid'] as string[],

  // Minimum follower count to consider for engagement
  minFollowers: 100,

  // Maximum tweets to fetch per keyword
  maxTweetsPerKeyword: 20,

  // How often to run monitoring (in hours)
  monitoringInterval: 24,
}

export type MonitorConfig = typeof MONITOR_CONFIG
