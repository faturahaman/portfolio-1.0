'use client'

import { useState } from 'react'
import { Check, Copy } from 'lucide-react'
import { PROFILE } from '@/data/resume'
import { useLanguage } from '@/lib/language-context'

export function ContactActions({ label }: { label: string }) {
  const { language } = useLanguage()
  const [status, setStatus] = useState<'idle' | 'copying' | 'copied' | 'error'>('idle')
  const isId = language === 'id'

  async function copyEmail() {
    setStatus('copying')
    try {
      await navigator.clipboard.writeText(PROFILE.email)
      setStatus('copied')
    } catch {
      setStatus('error')
    }
  }

  return (
    <div className="contact-actions">
      <div className="contact-action-buttons">
        <a href={`mailto:${PROFILE.email}`} className="button-primary">{label}</a>
        <button type="button" onClick={() => void copyEmail()} disabled={status === 'copying'} className="copy-email">
          {status === 'copied' ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {isId ? 'Salin email' : 'Copy email'}
        </button>
      </div>
      <p className="contact-copy-status" role="status" aria-live="polite">
        {status === 'copied' ? (isId ? 'Email tersalin. Mari mulai percakapan.' : 'Email copied. A conversation starts here.') : status === 'error' ? (isId ? 'Tidak dapat menyalin. Pilih alamat email di bawah.' : 'Copy unavailable. Select the email address below.') : '\u00a0'}
      </p>
      {status === 'error' && <p className="select-all text-sm">{PROFILE.email}</p>}
    </div>
  )
}
