'use client'

import { useEffect, useState, useRef } from 'react'

interface ProgressEvent {
  step: string
  message: string
  progress: number
  details?: {
    current?: number
    total?: number
    docUrl?: string
    documentId?: string
    conversionTimeMs?: number
  }
}

interface ConversionProgressProps {
  isOpen: boolean
  title: string
  markdown: string
  onComplete: (docUrl: string) => void
  onError: (error: string) => void
  onClose: () => void
}

const STEPS = [
  { id: 'validating', label: 'Validating', icon: '🔍' },
  { id: 'parsing', label: 'Parsing', icon: '📝' },
  { id: 'extracting_mermaid', label: 'Extracting', icon: '🎨' },
  { id: 'rendering_mermaid', label: 'Rendering', icon: '⚡' },
  { id: 'uploading_images', label: 'Uploading', icon: '☁️' },
  { id: 'creating_doc', label: 'Creating', icon: '📄' },
  { id: 'applying_formatting', label: 'Styling', icon: '✨' },
]

export function ConversionProgress({
  isOpen,
  title,
  markdown,
  onComplete,
  onError,
  onClose,
}: ConversionProgressProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [currentMessage, setCurrentMessage] = useState('Initializing...')
  const [displayedMessage, setDisplayedMessage] = useState('')
  const [progress, setProgress] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [docUrl, setDocUrl] = useState<string | null>(null)
  const [conversionTime, setConversionTime] = useState<number | null>(null)
  const [isComplete, setIsComplete] = useState(false)

  const onCompleteRef = useRef(onComplete)
  const onErrorRef = useRef(onError)
  const hasStartedRef = useRef(false)

  useEffect(() => {
    onCompleteRef.current = onComplete
    onErrorRef.current = onError
  }, [onComplete, onError])

  // Typewriter effect for messages
  useEffect(() => {
    if (!currentMessage) return

    setDisplayedMessage('')
    let index = 0
    const interval = setInterval(() => {
      if (index < currentMessage.length) {
        setDisplayedMessage(currentMessage.slice(0, index + 1))
        index++
      } else {
        clearInterval(interval)
      }
    }, 20)

    return () => clearInterval(interval)
  }, [currentMessage])

  useEffect(() => {
    if (!isOpen) {
      hasStartedRef.current = false
      return
    }

    if (hasStartedRef.current) return
    hasStartedRef.current = true

    // Reset state
    setCurrentStep(0)
    setCurrentMessage('Initializing...')
    setProgress(0)
    setError(null)
    setDocUrl(null)
    setConversionTime(null)
    setIsComplete(false)

    const controller = new AbortController()
    let streamCompleted = false
    let documentId: string | null = null

    // Fallback polling to check document status if stream ends unexpectedly
    const pollForCompletion = async () => {
      if (streamCompleted || !documentId) return

      try {
        const res = await fetch('/api/convert')
        const data = await res.json()
        const doc = data.documents?.find((d: any) => d.id === documentId)

        if (doc?.status === 'completed' && doc.googleDocUrl) {
          setIsComplete(true)
          setCurrentStep(STEPS.length)
          setProgress(100)
          setCurrentMessage('Document created successfully!')
          setDocUrl(doc.googleDocUrl)
          onCompleteRef.current(doc.googleDocUrl)
          streamCompleted = true
        } else if (doc?.status === 'failed') {
          setError('Conversion failed')
          onErrorRef.current('Conversion failed')
          streamCompleted = true
        }
      } catch (e) {
        console.error('Polling error:', e)
      }
    }

    const startConversion = async () => {
      try {
        const response = await fetch('/api/convert/stream', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title, markdown }),
          signal: controller.signal,
        })

        if (!response.ok) throw new Error('Failed to start conversion')

        const reader = response.body?.getReader()
        if (!reader) throw new Error('No response stream')

        const decoder = new TextDecoder()
        let buffer = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n\n')
          buffer = lines.pop() || ''

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const event: ProgressEvent = JSON.parse(line.slice(6))
                // Capture documentId for fallback polling
                if (event.details?.documentId) {
                  documentId = event.details.documentId
                }
                handleProgressEvent(event)
              } catch (e) {
                console.error('Failed to parse event:', e)
              }
            }
          }
        }

        // Stream ended - check if we got a completion event
        if (!streamCompleted && !isComplete && !error) {
          // Stream ended without completion, poll for status
          setCurrentMessage('Finalizing document...')
          // Poll a few times with increasing delays
          for (let i = 0; i < 5 && !streamCompleted; i++) {
            await new Promise(r => setTimeout(r, 1000 * (i + 1)))
            await pollForCompletion()
          }
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          // Connection error - try polling as fallback
          if (documentId && !streamCompleted) {
            setCurrentMessage('Connection lost, checking status...')
            for (let i = 0; i < 3 && !streamCompleted; i++) {
              await new Promise(r => setTimeout(r, 2000))
              await pollForCompletion()
            }
          }
          if (!streamCompleted) {
            setError(err.message || 'Conversion failed')
            onErrorRef.current(err.message || 'Conversion failed')
          }
        }
      }
    }

    const handleProgressEvent = (event: ProgressEvent) => {
      setCurrentMessage(event.message)
      setProgress(event.progress)

      if (event.step === 'error') {
        setError(event.message)
        onErrorRef.current(event.message)
        streamCompleted = true
        return
      }

      if (event.step === 'complete') {
        setIsComplete(true)
        setCurrentStep(STEPS.length)
        streamCompleted = true
        if (event.details?.docUrl) {
          setDocUrl(event.details.docUrl)
          onCompleteRef.current(event.details.docUrl)
        }
        if (event.details?.conversionTimeMs) {
          setConversionTime(event.details.conversionTimeMs)
        }
        return
      }

      const stepIndex = STEPS.findIndex((s) => s.id === event.step)
      if (stepIndex !== -1) {
        setCurrentStep(stepIndex)
      }
    }

    startConversion()
    return () => controller.abort()
  }, [isOpen, title, markdown])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Animated gradient background */}
      <div
        className="absolute inset-0 bg-gradient-to-br from-purple-900/90 via-slate-900/95 to-blue-900/90"
        style={{
          backgroundSize: '400% 400%',
          animation: 'gradient-shift 8s ease infinite',
        }}
      />

      {/* Floating particles effect */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-white/10 rounded-full"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animation: `float ${5 + Math.random() * 10}s ease-in-out infinite`,
              animationDelay: `${Math.random() * 5}s`,
            }}
          />
        ))}
      </div>

      {/* Glassmorphism card */}
      <div
        className="relative w-full max-w-md animate-fade-in-up"
        style={{
          animation: 'fade-in-up 0.5s ease-out',
        }}
      >
        <div
          className="relative rounded-3xl overflow-hidden"
          style={{
            background: 'rgba(255, 255, 255, 0.1)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          }}
        >
          {/* Header glow effect */}
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-px"
            style={{
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.5), transparent)',
            }}
          />

          <div className="p-8">
            {/* Status icon */}
            <div className="flex justify-center mb-6">
              <div
                className="relative w-20 h-20 rounded-full flex items-center justify-center"
                style={{
                  background: isComplete
                    ? 'linear-gradient(135deg, #10b981, #059669)'
                    : error
                    ? 'linear-gradient(135deg, #ef4444, #dc2626)'
                    : 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                  boxShadow: isComplete
                    ? '0 0 40px rgba(16, 185, 129, 0.4)'
                    : error
                    ? '0 0 40px rgba(239, 68, 68, 0.4)'
                    : '0 0 40px rgba(99, 102, 241, 0.4)',
                }}
              >
                {isComplete ? (
                  <svg className="w-10 h-10 text-white animate-scale-in" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                ) : error ? (
                  <svg className="w-10 h-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <div className="relative">
                    <div
                      className="w-10 h-10 border-3 border-white/30 border-t-white rounded-full"
                      style={{ animation: 'spin 1s linear infinite' }}
                    />
                  </div>
                )}

                {/* Pulse ring */}
                {!isComplete && !error && (
                  <div
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                      animation: 'pulse-ring 2s ease-out infinite',
                    }}
                  />
                )}
              </div>
            </div>

            {/* Title */}
            <h2 className="text-2xl font-bold text-white text-center mb-2">
              {isComplete ? 'All Done!' : error ? 'Oops!' : 'Creating Magic'}
            </h2>

            {/* Typewriter message */}
            <p className="text-white/70 text-center text-sm mb-6 h-5">
              {displayedMessage}
              {!isComplete && !error && <span className="animate-pulse">|</span>}
            </p>

            {/* Progress steps */}
            <div className="flex justify-center items-center gap-2 mb-6">
              {STEPS.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div
                    className={`
                      w-8 h-8 rounded-full flex items-center justify-center text-sm
                      transition-all duration-500 ease-out
                      ${index < currentStep
                        ? 'bg-green-500/80 scale-90'
                        : index === currentStep && !isComplete && !error
                        ? 'bg-white/20 scale-110 ring-2 ring-white/50'
                        : isComplete
                        ? 'bg-green-500/80 scale-90'
                        : 'bg-white/10 scale-75 opacity-50'
                      }
                    `}
                    style={{
                      animation: index === currentStep && !isComplete && !error
                        ? 'pulse 2s ease-in-out infinite'
                        : undefined,
                    }}
                  >
                    {index < currentStep || isComplete ? (
                      <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : (
                      <span>{step.icon}</span>
                    )}
                  </div>
                  {index < STEPS.length - 1 && (
                    <div
                      className={`
                        w-4 h-0.5 transition-all duration-500
                        ${index < currentStep || isComplete ? 'bg-green-500/80' : 'bg-white/10'}
                      `}
                    />
                  )}
                </div>
              ))}
            </div>

            {/* Progress bar */}
            <div className="relative h-2 bg-white/10 rounded-full overflow-hidden mb-6">
              <div
                className="absolute inset-y-0 left-0 rounded-full transition-all duration-500 ease-out"
                style={{
                  width: `${progress}%`,
                  background: isComplete
                    ? 'linear-gradient(90deg, #10b981, #34d399)'
                    : error
                    ? 'linear-gradient(90deg, #ef4444, #f87171)'
                    : 'linear-gradient(90deg, #6366f1, #a855f7, #ec4899)',
                  backgroundSize: '200% 100%',
                  animation: !isComplete && !error ? 'shimmer 2s linear infinite' : undefined,
                }}
              />
            </div>

            {/* Progress percentage */}
            <div className="flex justify-between items-center text-xs text-white/50 mb-6">
              <span>{STEPS[Math.min(currentStep, STEPS.length - 1)]?.label || 'Processing'}</span>
              <span className="font-mono">{progress}%</span>
            </div>

            {/* Completion info */}
            {isComplete && conversionTime && (
              <div
                className="text-center text-white/60 text-sm mb-6 animate-fade-in"
                style={{ animation: 'fade-in 0.5s ease-out' }}
              >
                Completed in {(conversionTime / 1000).toFixed(1)}s
              </div>
            )}

            {/* Error message */}
            {error && (
              <div
                className="bg-red-500/20 border border-red-500/30 rounded-xl p-4 mb-6"
                style={{ animation: 'shake 0.5s ease-out' }}
              >
                <p className="text-red-200 text-sm text-center">{error}</p>
              </div>
            )}

            {/* Action buttons */}
            <div className="flex gap-3">
              {isComplete && docUrl ? (
                <>
                  <button
                    onClick={onClose}
                    className="flex-1 py-3 px-4 rounded-xl text-white/70 text-sm font-medium
                             bg-white/5 hover:bg-white/10 transition-all duration-300
                             border border-white/10 hover:border-white/20"
                  >
                    Close
                  </button>
                  <a
                    href={docUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 py-3 px-4 rounded-xl text-white text-sm font-medium
                             bg-gradient-to-r from-green-500 to-emerald-600
                             hover:from-green-400 hover:to-emerald-500
                             transition-all duration-300 text-center
                             shadow-lg shadow-green-500/25 hover:shadow-green-500/40
                             hover:scale-[1.02] active:scale-[0.98]"
                  >
                    Open Document →
                  </a>
                </>
              ) : error ? (
                <button
                  onClick={onClose}
                  className="w-full py-3 px-4 rounded-xl text-white text-sm font-medium
                           bg-white/10 hover:bg-white/20 transition-all duration-300
                           border border-white/10"
                >
                  Close
                </button>
              ) : (
                <div className="w-full text-center text-white/40 text-sm">
                  Please wait while we work our magic...
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Document title badge */}
        <div
          className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full
                     bg-white/10 backdrop-blur-sm border border-white/20
                     text-white/60 text-xs truncate max-w-[80%]"
        >
          {title}
        </div>
      </div>

      {/* CSS Animations */}
      <style jsx>{`
        @keyframes gradient-shift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }

        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(0deg); opacity: 0.3; }
          50% { transform: translateY(-20px) rotate(180deg); opacity: 0.8; }
        }

        @keyframes fade-in-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes fade-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes scale-in {
          from { transform: scale(0); }
          to { transform: scale(1); }
        }

        @keyframes pulse-ring {
          0% { transform: scale(1); opacity: 0.5; }
          100% { transform: scale(1.5); opacity: 0; }
        }

        @keyframes shimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
      `}</style>
    </div>
  )
}
