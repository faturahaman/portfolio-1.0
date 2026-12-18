'use client'

import { useEffect, useState } from 'react'

type Transition = { label: string; id: number }

export function PersonaSplash() {
  const [transition, setTransition] = useState<Transition | null>(null)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    let introTimer: ReturnType<typeof setTimeout> | undefined
    const showLabel = (label: string) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      clearTimeout(timer)
      setTransition({ label, id: Date.now() })
      timer = setTimeout(() => setTransition(null), 950)
    }
    const show = (event: Event) => {
      clearTimeout(introTimer)
      showLabel((event as CustomEvent<string>).detail)
    }
    window.addEventListener('persona-transition', show)

    try {
      if (!sessionStorage.getItem('portfolio-intro-seen')) {
        introTimer = setTimeout(() => {
          try { sessionStorage.setItem('portfolio-intro-seen', '1') } catch { /* Storage can be disabled. */ }
          showLabel('Riffatur.')
        }, 0)
      }
    } catch {
      // Navigation remains usable when storage is unavailable.
    }

    return () => {
      window.removeEventListener('persona-transition', show)
      clearTimeout(timer)
      clearTimeout(introTimer)
    }
  }, [])

  if (!transition) return null
  return (
    <div key={transition.id} className="persona-splash" aria-hidden="true">
      <div className="persona-splash-content">
        <span className="persona-splash-caption">RIFFATUR / PORTFOLIO</span>
        <span className="persona-splash-title">{transition.label}</span>
        <span className="persona-splash-line" />
      </div>
    </div>
  )
}
