'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Code, Clapperboard } from 'lucide-react'
import { useLanguage } from '@/lib/language-context'

export function PersonaSwitcher({ withLabels = false, onNavigate }: { withLabels?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname()
  const { t } = useLanguage()
  const isVideo = pathname.startsWith('/video-editor')
  const options = [
    { href: '/', selected: !isVideo, Icon: Code, label: t('persona.webDeveloper') },
    { href: '/video-editor', selected: isVideo, Icon: Clapperboard, label: t('persona.videoEditor') },
  ]
  return (
    <div className="segmented-control" data-selection={isVideo ? 'second' : 'first'} role="group" aria-label={t('persona.switchAriaLabel')}>
      {options.map(({ href, selected, Icon, label }) => (
        <Link key={href} href={href} onClick={(event) => {
          if (!selected && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0) {
            window.dispatchEvent(new Event('persona-transition'))
          }
          onNavigate?.()
        }} className="segment" aria-current={selected ? 'page' : undefined} aria-label={label} title={label}>
          <Icon size={16} className="shrink-0" />
          {withLabels && <span>{label}</span>}
        </Link>
      ))}
    </div>
  )
}

