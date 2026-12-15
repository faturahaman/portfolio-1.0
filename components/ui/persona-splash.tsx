'use client'

import { useEffect, useState } from 'react'
import { DotLottieReact } from '@lottiefiles/dotlottie-react'

export function PersonaSplash() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    const show = () => {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
      setVisible(true)
      clearTimeout(timer)
      timer = setTimeout(() => setVisible(false), 1800)
    }
    window.addEventListener('persona-transition', show)
    return () => {
      window.removeEventListener('persona-transition', show)
      clearTimeout(timer)
    }
  }, [])

  if (!visible) return null
  return (
    <div className="persona-splash" aria-hidden="true">
      <DotLottieReact src="/persona-splash.lottie" autoplay className="persona-splash-animation" />
    </div>
  )
}
