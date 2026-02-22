type GTagEvent = {
  action: string
  category: string
  label?: string
  value?: number
}

declare global {
  interface Window {
    gtag: (
      command: 'event' | 'config' | 'js',
      targetId: string,
      config?: Record<string, unknown>
    ) => void
  }
}

export const GA_TRACKING_ID = process.env.NEXT_PUBLIC_GA_ID

export const pageview = (url: string) => {
  if (typeof window !== 'undefined' && window.gtag && GA_TRACKING_ID) {
    window.gtag('config', GA_TRACKING_ID, {
      page_path: url,
    })
  }
}

export const event = ({ action, category, label, value }: GTagEvent) => {
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', action, {
      event_category: category,
      event_label: label,
      value: value,
    })
  }
}

// Predefined events for Docmaid
export const trackSignIn = () => {
  event({
    action: 'sign_in',
    category: 'authentication',
  })
}

export const trackDocumentCreated = () => {
  event({
    action: 'document_created',
    category: 'engagement',
  })
}

export const trackExportToGoogleDocs = () => {
  event({
    action: 'export_to_google_docs',
    category: 'conversion',
  })
}

export const trackMermaidRendered = (diagramType?: string) => {
  event({
    action: 'mermaid_rendered',
    category: 'feature_usage',
    label: diagramType,
  })
}

export const trackPreviewToggle = (mode: 'edit' | 'preview') => {
  event({
    action: 'preview_toggle',
    category: 'engagement',
    label: mode,
  })
}
