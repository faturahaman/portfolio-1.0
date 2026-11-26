"use client"

import { useEffect, useRef, useState } from "react"
import { usePathname } from "next/navigation"
import Link from "next/link"
import { AnimatePresence } from "motion/react"
import * as m from "motion/react-m"
import * as Dialog from "@radix-ui/react-dialog"
import { Menu, X } from "lucide-react"
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler"
import { LanguageSwitcher } from "@/components/ui/language-switcher"
import { PersonaSwitcher } from "@/components/ui/persona-switcher"
import { useLanguage } from "@/lib/language-context"
import { PROFILE } from "@/data/resume"

const DEV_LINKS = [
  { href: "#about", key: "nav.about" },
  { href: "#experience", key: "nav.experience" },
  { href: "#selected-work", key: "nav.projects" },
  { href: "#skills", key: "nav.skills" },
  { href: "#certifications", key: "nav.certifications" },
]
const VIDEO_LINKS = [
  { href: "#reel", key: "videoEditor.navReel" },
  { href: "#skills", key: "videoEditor.navSkills" },
  { href: "#process", key: "videoEditor.navProcess" },
]

export function Navbar() {
  const pathname = usePathname()
  const { language, t } = useLanguage()
  const [menuOpen, setMenuOpen] = useState(false)
  const [active, setActive] = useState("#about")
  const pendingAnchor = useRef<string | null>(null)
  const isVideo = pathname.startsWith("/video-editor")
  const links = isVideo ? VIDEO_LINKS : DEV_LINKS

  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px)")
    const close = () => { if (query.matches) setMenuOpen(false) }
    query.addEventListener("change", close)
    return () => query.removeEventListener("change", close)
  }, [])

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) setActive(`#${entry.target.id}`)
      }
    }, { rootMargin: "-15% 0px -60% 0px", threshold: 0 })
    for (const { href } of links) {
      const section = document.querySelector(href)
      if (section) observer.observe(section)
    }
    return () => observer.disconnect()
  }, [links])

  const menuLabel = language === "id" ? "Navigasi" : "Navigation"
  const closeLabel = language === "id" ? "Tutup menu" : "Close menu"
  const themeControl = <AnimatedThemeToggler className="icon-button" />

  return (
    <header className="site-header">
      <nav aria-label={menuLabel} className="nav-shell">
        <Link href={isVideo ? "/video-editor" : "/"} className="brand">riffatur<span>.</span></Link>
        <div className="hidden sm:block"><PersonaSwitcher /></div>
        <div className="desktop-links">
          {links.map(({ href, key }) => (
            <a key={href} href={href} className="nav-link" aria-current={active === href ? "location" : undefined} onClick={() => setActive(href)}>
              <span className="relative">{t(key)}</span>
            </a>
          ))}
        </div>
        <div className="nav-controls">
          <LanguageSwitcher />
          {themeControl}
          <a href={`mailto:${PROFILE.email}`} className="button-primary hidden! lg:inline-flex!">{t("nav.hireMe")}</a>
          <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
            <Dialog.Trigger asChild>
              <button type="button" className="icon-button lg:hidden!" aria-label={language === "id" ? "Buka menu" : "Open menu"}><Menu size={20} /></button>
            </Dialog.Trigger>
            <AnimatePresence>
              {menuOpen && <Dialog.Portal forceMount>
                <Dialog.Overlay forceMount asChild>
                  <m.div className="menu-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
                </Dialog.Overlay>
                <Dialog.Content forceMount asChild onCloseAutoFocus={(event) => {
                  const anchor = pendingAnchor.current
                  if (!anchor) return
                  pendingAnchor.current = null
                  event.preventDefault()
                  // Wait for Radix to release its scroll lock after the exit.
                  requestAnimationFrame(() => {
                    const section = document.querySelector<HTMLElement>(anchor)
                    if (!section) return
                    window.history.pushState(null, "", anchor)
                    section.tabIndex = -1
                    section.focus({ preventScroll: true })
                    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
                    section.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" })
                  })
                }}>
                  <m.div className="mobile-menu" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
                    <div className="flex items-center justify-between mb-6">
                      <Dialog.Title className="eyebrow">{menuLabel}</Dialog.Title>
                      <Dialog.Close asChild><button className="icon-button" aria-label={closeLabel}><X size={20} /></button></Dialog.Close>
                    </div>
                    <Dialog.Description className="sr-only">{language === "id" ? "Pilih bagian portfolio atau ganti bidang." : "Choose a portfolio section or switch disciplines."}</Dialog.Description>
                    <div className="mb-6"><PersonaSwitcher withLabels onNavigate={() => setMenuOpen(false)} /></div>
                    <div className="flex flex-col">
                      {links.map(({ href, key }, index) => (
                        <m.div key={href} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.035 }}>
                          <a href={href} className="mobile-nav-link" onClick={(event) => {
                            event.preventDefault()
                            pendingAnchor.current = href
                            setActive(href)
                            setMenuOpen(false)
                          }}>{t(key)}</a>
                        </m.div>
                      ))}
                    </div>
                    <Dialog.Close asChild><a href={`mailto:${PROFILE.email}`} className="button-primary w-full mt-8">{t("nav.hireMe")}</a></Dialog.Close>
                  </m.div>
                </Dialog.Content>
              </Dialog.Portal>}
            </AnimatePresence>
          </Dialog.Root>
        </div>
      </nav>
    </header>
  )
}
