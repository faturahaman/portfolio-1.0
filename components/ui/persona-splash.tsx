'use client'

import { useEffect, useState } from 'react'

type Transition = { label: string; id: number }

export function PersonaSplash() {
  const [transition, setTransition] = useState<Transition | null>(null)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const show = (event: Event) => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      const label = (event as CustomEvent<string>).detail
      clearTimeout(timer)
      setTransition({ label, id: Date.now() })
      timer = setTimeout(() => setTransition(null), 950)
    }
    window.addEventListener('persona-transition', show)
    return () => {
      window.removeEventListener('persona-transition', show)
      clearTimeout(timer)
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
