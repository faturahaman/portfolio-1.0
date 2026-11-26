"use client"

import { useRef } from "react"
import { useTheme } from "next-themes"
import { useLanguage } from "@/lib/language-context"
import { Moon, Sun } from "lucide-react"
import { flushSync } from "react-dom"

/** A short crossfade; no expanding masks, geometry reads, or animation library. */
export function AnimatedThemeToggler({ className }: { className?: string }) {
  const { setTheme } = useTheme()
  const { language } = useLanguage()
  const active = useRef<ViewTransition | null>(null)

  function toggle() {
    const next = document.documentElement.classList.contains("dark") ? "light" : "dark"
    const apply = () => {
      document.documentElement.classList.toggle("dark", next === "dark")
      setTheme(next)
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !document.startViewTransition) {
      apply()
      return
    }
    active.current?.skipTransition()
    const transition = document.startViewTransition(() => flushSync(apply))
    active.current = transition
    // A rapidly replaced transition can reject `ready` even though its update
    // still completes. Consume that cancellation independently of `finished`.
    void transition.ready.catch(() => {})
    void transition.finished.catch(() => {}).finally(() => {
      if (active.current === transition) active.current = null
    })
  }

  return (
    <button type="button" className={className} onClick={toggle} aria-label={language === "id" ? "Ganti tema" : "Toggle theme"}>
      <Moon className="dark:hidden" aria-hidden="true" />
      <Sun className="hidden dark:block" aria-hidden="true" />
    </button>
  )
}
