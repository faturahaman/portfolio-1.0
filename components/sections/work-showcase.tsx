'use client'

import { useId, useRef, useState, type KeyboardEvent } from 'react'
import type { CaseStudy } from '@/data/case-studies'
import { useLanguage } from '@/lib/language-context'

export function WorkShowcase({ caseStudies }: { caseStudies: CaseStudy[] }) {
  const { language, t } = useLanguage()
  const [selection, setSelection] = useState({ projectId: caseStudies[0]?.id ?? '', layer: 0 })
  const id = useId()
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const projectIndex = Math.max(0, caseStudies.findIndex(study => study.id === selection.projectId))
  const item = caseStudies[projectIndex]
  const isId = language === 'id'

  function select(project: number) {
    setSelection({ projectId: caseStudies[project].id, layer: 0 })
  }

  function navigate(event: KeyboardEvent, index: number) {
    let next: number
    if (event.key === 'ArrowRight') next = (index + 1) % caseStudies.length
    else if (event.key === 'ArrowLeft') next = (index - 1 + caseStudies.length) % caseStudies.length
    else if (event.key === 'Home') next = 0
    else if (event.key === 'End') next = caseStudies.length - 1
    else return
    event.preventDefault()
    select(next)
    tabs.current[next]?.focus()
  }

  if (!item) return (
    <section id="selected-work" className="work-showcase">
      <h2 className="eyebrow">{isId ? 'Karya pilihan' : 'Selected work'}</h2>
      <p className="mt-6 text-sm text-gray-500">{isId ? 'Studi kasus baru akan hadir di sini.' : 'New case studies will appear here.'}</p>
    </section>
  )

  return (
    <section id="selected-work" className="work-showcase" aria-labelledby={`${id}-heading`}>
      <div className="work-heading">
        <div>
          <p className="eyebrow">{isId ? 'Di balik pengerjaan' : 'Behind the build'}</p>
          <h2 id={`${id}-heading`}>{isId ? 'Bukan sekadar' : 'More than'}<br /><em>{isId ? 'tampilan.' : 'a good interface.'}</em></h2>
        </div>
        <p>{isId ? 'Pilihan pengalaman, sistem yang dibangun, dan dampak yang dihasilkan. Pilih proyek untuk menjelajahinya.' : 'Selected experience, the systems behind it, and the difference they made. Choose a project to explore.'}</p>
      </div>

      <div className="work-tabs" role="tablist" aria-label={isId ? 'Pilih pengalaman proyek' : 'Choose a project experience'}>
        {caseStudies.map((study, index) => (
          <button type="button" key={study.id} role="tab" id={`${id}-tab-${index}`} aria-selected={projectIndex === index}
            aria-controls={`${id}-panel`} tabIndex={projectIndex === index ? 0 : -1}
            ref={element => { tabs.current[index] = element }}
            onClick={() => select(index)} onKeyDown={event => navigate(event, index)}>
            <span className="work-tab-dot" aria-hidden="true" />{study.category[language]}
          </button>
        ))}
      </div>

      <div key={item.id} id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-tab-${projectIndex}`} tabIndex={0} className="work-panel">
        <div className="work-story">
          <div>
            <p className="work-context">{item.summary[language]}</p>
            <h3>{item.title[language]}</h3>
          </div>
          <div className="work-result"><span>{item.metric}</span><p>{item.metricLabel[language]}</p></div>
          <p className="work-outcome">{item.outcome[language]}</p>
          <ul className="work-stack" aria-label={isId ? 'Teknologi' : 'Technologies'}>{item.tags.map(tag => <li key={tag}>{tag}</li>)}</ul>
        </div>

        <div className="work-canvas">
          <div className="work-canvas-header"><span>{isId ? 'Peta sistem' : 'System map'}</span><span>{isId ? 'Gambaran sederhana' : 'Simplified overview'}</span></div>
          <div className="work-diagram" role="group" aria-label={isId ? 'Jelajahi bagian sistem' : 'Explore the system layers'}>
            {item.layers.map((layer, index) => (
              <button type="button" key={layer.name} aria-pressed={selection.layer === index} aria-controls={`${id}-layer`}
                onClick={() => setSelection(current => ({ ...current, layer: index }))}>
                <span className="work-node-symbol" aria-hidden="true">{index === 0 ? <svg viewBox="0 0 32 32"><rect x="5" y="6" width="22" height="20" rx="2" /><path d="M5 12h22M10 9h1m3 0h1M10 17h12M10 21h8" /></svg> : index === 1 ? <svg viewBox="0 0 32 32"><path d="m11 9-7 7 7 7m10-14 7 7-7 7m-3-18-4 22" /></svg> : <svg viewBox="0 0 32 32"><ellipse cx="16" cy="8" rx="10" ry="4" /><path d="M6 8v16c0 5 20 5 20 0V8M6 16c0 5 20 5 20 0" /></svg>}</span>
                <span>{layer.name}</span>
              </button>
            ))}
          </div>
          <div className="work-layer" id={`${id}-layer`} aria-live="polite" aria-atomic="true">
            <span className="eyebrow">{item.layers[selection.layer].name}</span>
            <p key={selection.layer}>{item.layers[selection.layer].detail[language]}</p>
          </div>
          <p className="work-canvas-hint">{isId ? 'Pilih bagian pada diagram untuk melihat detailnya.' : 'Select a layer above to look a little closer.'}</p>
        </div>
      </div>
      <div className="work-bottom"><span>{isId ? 'Diambil dari pengalaman kerja & freelance.' : 'From internship & freelance experience.'}</span><a href="#experience">{t('experience.title')}</a></div>
    </section>
  )
}
