import { ImageResponse } from 'next/og'

export const runtime = 'edge'

export const alt = 'Docmaid - Markdown to Google Docs'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

export default async function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: 'linear-gradient(135deg, #f8f4e5 0%, #ffffff 100%)',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'system-ui, sans-serif',
        }}
      >
        {/* Logo representation */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 40,
          }}
        >
          {/* Document icon with D shape */}
          <div
            style={{
              width: 120,
              height: 150,
              background: 'white',
              border: '4px solid #6b7280',
              borderRadius: 8,
              position: 'relative',
              display: 'flex',
            }}
          >
            {/* Folded corner */}
            <div
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                width: 40,
                height: 40,
                background: 'linear-gradient(135deg, #9ca3af 0%, #6b7280 100%)',
                display: 'flex',
              }}
            />
            {/* Purple accent */}
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                width: 50,
                height: 50,
                background: 'linear-gradient(135deg, #a855f7 0%, #6c13e7 100%)',
                display: 'flex',
              }}
            />
          </div>
        </div>

        {/* Title */}
        <div
          style={{
            fontSize: 72,
            fontWeight: 800,
            color: '#09090b',
            marginBottom: 16,
            display: 'flex',
          }}
        >
          Docmaid
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: 32,
            color: '#6b7280',
            marginBottom: 24,
            display: 'flex',
          }}
        >
          Markdown → Google Docs
        </div>

        {/* Feature badges */}
        <div
          style={{
            display: 'flex',
            gap: 16,
          }}
        >
          <div
            style={{
              background: '#6c13e7',
              color: 'white',
              padding: '12px 24px',
              borderRadius: 24,
              fontSize: 20,
              fontWeight: 600,
              display: 'flex',
            }}
          >
            Mermaid Diagrams
          </div>
          <div
            style={{
              background: '#09090b',
              color: 'white',
              padding: '12px 24px',
              borderRadius: 24,
              fontSize: 20,
              fontWeight: 600,
              display: 'flex',
            }}
          >
            Free & Secure
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  )
}
