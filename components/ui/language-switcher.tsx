'use client'

import { useState } from 'react'
import { useLanguage } from '@/lib/language-context'

export function LanguageSwitcher() {
  const { language, setLanguage } = useLanguage()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState(false)
  async function change(next: 'en' | 'id') {
    if (pending || language === next) return
    setPending(true)
    setError(false)
    try { await setLanguage(next) }
    catch { setError(true) }
    finally { setPending(false) }
  }
  return (
    <div className="relative">
      <div className="segmented-control language-control" data-selection={language === 'id' ? 'second' : 'first'} role="group" aria-label={language === 'id' ? 'Bahasa' : 'Language'} aria-busy={pending}>
        {(['en', 'id'] as const).map(code => (
          <button key={code} type="button" className="segment" disabled={pending} aria-pressed={language === code} aria-label={code === 'en' ? 'Switch to English' : 'Ganti ke Bahasa Indonesia'} onClick={() => void change(code)}>
            <span className="relative">{code.toUpperCase()}</span>
          </button>
        ))}
      </div>
      {error && <span role="alert" className="language-error">{language === 'id' ? 'Gagal mengganti bahasa. Coba lagi.' : 'Language change failed. Try again.'}</span>}
    </div>
  )
}
