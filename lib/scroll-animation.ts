'use client'

import { useEffect } from 'react'

/** One observer and one opacity reveal per section, without nested animations. */
export function useScrollAnimations() {
  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>('.scroll-fade-section')
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || typeof IntersectionObserver === 'undefined') {
      sections.forEach(section => section.classList.add('is-visible'))
      return
    }
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-visible')
        observer.unobserve(entry.target)
      }
    }, { threshold: 0, rootMargin: '0px 0px 80px 0px' })
    sections.forEach(section => observer.observe(section))
    return () => observer.disconnect()
  }, [])
}
