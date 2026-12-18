import Image from "next/image"
import avatar from "@/public/avatar.webp"
import { Download } from "lucide-react"
import { PROFILE } from "@/data/resume"
import { getCombinedAltText, altTexts } from "@/lib/alt-text"
import { getT } from "@/lib/server-language"
import { BioParagraph } from "./bio-paragraph"
import BlurText from "@/components/ui/blur-text"

export async function HeroSection() {
  const t = await getT()

  return (
    <section
      id="about"
      className="hero-section"
    >
      <div className="hero-grid">

        {/* Photo — above the text on mobile, to its right on desktop.
            This used to be two separate <Image priority> elements toggled with
            hidden/sm:hidden. Both stayed in the DOM, so the browser preloaded
            two avatars (at two different `quality` values, so they couldn't
            even share an optimizer cache entry) and only ever painted one.
            One element + `order` gives the same layout for half the bytes. */}
        <figure className="hero-portrait">
          <div className="portrait-frame">
            <Image
              src={avatar}
              alt={getCombinedAltText(altTexts.profilePicture)}
              fill
              sizes="(max-width: 639px) 112px, (max-width: 1023px) 220px, 280px"
              className="portrait-image"
              preload
              quality={80}
            />
          </div>
          <figcaption className="portrait-caption"><span>Bogor, Indonesia</span><span>{t("persona.webDeveloper")}</span></figcaption>
        </figure>

        {/* ── Left: text content ── */}
        <div className="hero-copy">
          <p className="availability-label">
            {t("hero.availableForWork")}
          </p>

          <h1 className="hero-title">
            {t("hero.title").split(/\s+/).slice(0, -1).join(" ")}<br /><em>{t("hero.title").split(/\s+/).at(-1)}</em>
          </h1>

          <BlurText text={t("hero.subtitle")} className="hero-subtitle" delay={55} blur={5} distance={12} stepDuration={0.3} />

          <BioParagraph />

          {/* Links + CV button */}
          <div className="hero-actions">
            {/* Get my CV */}
            <a
              href={PROFILE.cv}
              download
              className="button-primary"
            >
              <Download className="w-4 h-4" />
              {t("hero.getCV")}
            </a>

            <a href="#selected-work" className="hero-work-link">{t("hero.viewWork")}</a>

            {/* Email */}
            <a
              href={`mailto:${PROFILE.email}`}
              className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors min-w-0"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span className="truncate">{PROFILE.email}</span>
            </a>

            {/* LinkedIn */}
            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-colors flex-shrink-0"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 flex-shrink-0" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
              </svg>
              LinkedIn
            </a>
          </div>
        </div>

      </div>
    </section>
  )
}
