'use client'

import { useEffect, useRef } from 'react'
import type { ScrambleInstance } from '@scrambl/core'

export function ScrambleName({ name }: { name: string }) {
  const textRef = useRef<HTMLSpanElement>(null)
  const animationRef = useRef<ScrambleInstance | null>(null)
  const loadingRef = useRef(false)
  const mountedRef = useRef(true)

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      animationRef.current?.destroy()
      animationRef.current = null
    }
  }, [])

  async function animate() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || loadingRef.current) return
    if (animationRef.current) {
      animationRef.current.restart()
      return
    }
    loadingRef.current = true
    try {
      const { scramble } = await import('@scrambl/core')
      if (!mountedRef.current || !textRef.current) return
      animationRef.current = scramble(textRef.current, {
        text: name,
        chars: 'uppercase',
        duration: 650,
        from: 'left',
        ease: 'easeOutCubic',
      })
    } catch {
      // Keep the original name visible if the animation cannot load.
    } finally {
      loadingRef.current = false
    }
  }

  return <em className="scramble-name" onPointerEnter={animate} onPointerDown={animate} aria-label={name}><span ref={textRef} aria-hidden="true">{name}</span></em>
}
