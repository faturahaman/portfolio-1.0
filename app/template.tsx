'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { ScrollAnimator } from '@/components/scroll-animator'

let previousPath: string | null = null

export default function Template({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isNavigation = previousPath !== null && previousPath !== pathname
  useEffect(() => { previousPath = pathname }, [pathname])
  return (
    <>
      <ScrollAnimator />
      <div className={isNavigation ? 'page-transition' : undefined}>{children}</div>
    </>
  )
}
